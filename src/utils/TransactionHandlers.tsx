import { Connection, PublicKey, Transaction } from "@solana/web3.js";
import { UserAccount } from "@/lib/UserAccount";
import { createRoot } from 'react-dom/client';
import { LoadingSpinner } from "@/components/Icons/LoadingSpinner";
import { TokenE } from "@/lib/Token";

interface xx {
  connection: Connection;
  transaction: Transaction;
  wallet: any;
  enableSigning: boolean;
}

export const TRX_URL = (txid: string) =>
  `https://explorer.solana.com/tx/${txid}?cluster=devnet`;

export const ACCOUNT_URL = (address: string) =>
  `https://explorer.solana.com/address/${address}?cluster=devnet`;

export async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const getUnixTs = () => {
  return new Date().getTime() / 1000;
};

export async function manualSendTransaction(
  transaction: Transaction,
  publicKey: PublicKey,
  connection: Connection,
  signTransaction: any,
  getIndexerUserData?: () => Promise<UserAccount>,
  setUserData?: (userData: UserAccount) => void,
  collateralIn?: number,
  sizeUsd?: number,
  collateralTokenE?: TokenE,
  successMessage?: string,
  failMessage?: string,
) {

  try {
    transaction.feePayer = publicKey;
    transaction.recentBlockhash = (
      await connection.getLatestBlockhash({ commitment: "finalized" })
    ).blockhash;

    return await sendSignedTransactionAndNotify({
      connection,
      transaction,
      successMessage: successMessage ?? "",
      failMessage: failMessage ?? "",
      signTransaction,
      enableSigning: true,
      getIndexerUserData,
      setUserData,
      tradeDetails: collateralIn && sizeUsd ? {
        collateralIn,
        sizeUsd,
        collateralToken: collateralTokenE,
      } : undefined,
    });
  } catch (error) {
    console.error("Error in manualSendTransaction:", error);
    throw error;
  }
}

export async function awaitTransactionSignatureConfirmation({
  connection,
  txid,
  timeout,
  confirmations = 1,
}: {
  connection: Connection;
  txid: string;
  timeout: number;
  confirmations: Number;
}) {
  let done = false;
  const result = await new Promise((resolve, reject) => {
    // eslint-disable-next-line
    (async () => {
      setTimeout(() => {
        if (done) {
          return;
        }
        done = true;
        // console.log('Timed out for txid', txid);
        reject({ timeout: true });
      }, timeout);

      while (!done) {
        // eslint-disable-next-line
        (async () => {
          try {
            const signatureStatuses = await connection.getSignatureStatuses([
              txid,
            ]);
            const result = signatureStatuses && signatureStatuses.value[0];
            if (!done) {
              if (!result) {
                // console.log('REST null result for', txid, result);
              } else if (result.err) {
                // console.log('REST error for', txid, result);
                done = true;
                reject(result.err);
              }
              // @ts-ignore
              else if (
                !(
                  (result.confirmations != null && Number(result.confirmations) >= Number(confirmations)) ||
                  result.confirmationStatus === "finalized"
                )
              ) {
              } else {
                console.log("confirmed", txid, result);
                done = true;
                resolve(result);
              }
            }
          } catch (e) {
            if (!done) {
              // console.log('REST connection error: txid', txid, e);
            }
          }
        })();
        await sleep(1000);
      }
    })();
  });
  done = true;
  return result;
}

export const sendTransaction = async ({
  connection,
  transaction,
  wallet,
  enableSigning = true,
}: xx) => {
  if (!transaction.recentBlockhash) {
    let hash = await connection.getLatestBlockhash();
    transaction.recentBlockhash = hash.blockhash;
  }
  if (enableSigning) {
    transaction = await wallet.signTransaction(transaction);
  }
  const rawTransaction = transaction.serialize();

  const txid = await connection.sendRawTransaction(rawTransaction, {
    skipPreflight: true,
  });
  return { txid, rawTransaction };
};

export const sendRawTransaction = async ({
  connection,
  txid,
  rawTransaction,
}: {
  connection: Connection;
  txid: string;
  rawTransaction: any;
}) => {
  const timeout = 60000,
    confirmLevel = "processed";
  const startTime = getUnixTs();
  let done = false;
  (async () => {
    await sleep(1000);
    while (!done && getUnixTs() - startTime < timeout) {
      connection.sendRawTransaction(rawTransaction, {
        skipPreflight: true,
      });
      await sleep(1000);
    }
  })();
  try {
    await awaitTransactionSignatureConfirmation({
      connection,
      txid,
      timeout,
      confirmations: 10,
    });
    // notify(successMessage);
  } catch (err: any) {
    if (err.timeout) {
      throw new Error("Transaction timed out");
      // notify(txid+" "+ " - Timed out", "error");
    }
    throw new Error("Transaction Failed : " + err.message);
    // notify(txid+" "+failMessage, "error");
  } finally {
    done = true;
  }
};

interface ToastProps {
  message: string;
  type: 'loading' | 'success' | 'error';
  txid?: string;
  onClose: () => void;
  tradeDetails?: {
    collateralIn?: number;
    sizeUsd?: number;
    collateralToken?: TokenE;
  };
}

interface ToastOptions {
  duration?: number;
}

const Toast = ({ message, type, txid, onClose, tradeDetails }: ToastProps) => {
  const icons = {
    loading: <LoadingSpinner className="w-5 h-5" />,
    success: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    error: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
  };

  const statusColors = {
    loading: {
      bg: 'bg-blue-900/80',
      border: 'border-blue-500/30',
      icon: 'bg-blue-500/20',
      text: 'text-blue-100',
      secondary: 'text-blue-300',
      hover: 'hover:text-blue-100',
      divider: 'border-blue-500/20',
    },
    success: {
      bg: 'bg-green-900/80',
      border: 'border-green-500/30',
      icon: 'bg-green-500/20',
      text: 'text-green-100',
      secondary: 'text-green-300',
      hover: 'hover:text-green-100',
      divider: 'border-green-500/20',
    },
    error: {
      bg: 'bg-red-900/80',
      border: 'border-red-500/30',
      icon: 'bg-red-500/20',
      text: 'text-red-100',
      secondary: 'text-red-300',
      hover: 'hover:text-red-100',
      divider: 'border-red-500/20',
    },
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 animate-slideInLeft">
      <div className={`
        relative overflow-hidden
        rounded-lg border backdrop-blur-sm
        ${statusColors[type].bg}
        ${statusColors[type].border}
        shadow-lg
        w-[340px]
      `}>
        {type === 'loading' && (
          <div className="absolute top-0 left-0 h-0.5 w-full bg-blue-500/20">
            <div className="h-full w-1/2 bg-blue-500 animate-progress"></div>
          </div>
        )}

        <div className="p-4">
          <div className="flex gap-3">
            {/* Icon */}
            <div className={`
              flex-shrink-0
              rounded-lg
              ${statusColors[type].icon}
              ${statusColors[type].text}
              w-8 h-8
              flex items-center justify-center
              mt-0.5
            `}>
              {icons[type]}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              {/* Header */}
              <div className="flex justify-between items-start mb-2">
                <h3 className={`text-xs font-medium ${statusColors[type].text} leading-5 mt-[1px]`}>
                  {message}
                </h3>
                <button 
                  onClick={onClose}
                  className={`ml-2 ${statusColors[type].secondary} ${statusColors[type].hover} transition-colors`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Divider - Always show */}
              <div className={`border-t ${statusColors[type].divider} my-2`} />

              {/* Trade Details */}
              {tradeDetails ? (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className={`${statusColors[type].secondary}`}>Size</span>
                    <span className={`${statusColors[type].text} font-medium`}>
                      ${tradeDetails.sizeUsd?.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className={`${statusColors[type].secondary}`}>Collateral</span>
                    <span className={`${statusColors[type].text} font-medium`}>
                      {tradeDetails.collateralIn?.toLocaleString()} {tradeDetails.collateralToken}
                    </span>
                  </div>
                </div>
              ) : (
                // Transaction Link for non-trade toasts
                txid && type !== 'loading' && (
                  <div className="flex justify-end">
                    <a
                      href={TRX_URL(txid)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`
                        inline-flex items-center gap-1 
                        text-xs ${statusColors[type].secondary} 
                        ${statusColors[type].hover} transition-colors
                      `}
                    >
                      View on explorer
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                )
              )}

              {/* Transaction Link for trade toasts */}
              {tradeDetails && txid && type !== 'loading' && (
                <div className="mt-2 flex justify-end">
                  <a
                    href={TRX_URL(txid)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`
                      inline-flex items-center gap-1 
                      text-xs ${statusColors[type].secondary} 
                      ${statusColors[type].hover} transition-colors
                    `}
                  >
                    View on explorer
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const createToast = (props: ToastProps, options: ToastOptions = {}) => {
  const container = document.createElement('div');
  container.className = 'fixed bottom-4 left-4 z-50';
  document.body.appendChild(container);

  const root = createRoot(container);
  
  const updateToast = (newProps: Partial<ToastProps>) => {
    root.render(
      <Toast
        {...props}
        {...newProps}
        onClose={() => {
          root.unmount();
          container.remove();
        }}
      />
    );
  };

  root.render(
    <Toast
      {...props}
      onClose={() => {
        root.unmount();
        container.remove();
      }}
    />
  );

  if (options.duration) {
    setTimeout(() => {
      root.unmount();
      container.remove();
    }, options.duration);
  }

  return { 
    remove: () => {
      root.unmount();
      container.remove();
    },
    update: updateToast
  };
};

export const sendSignedTransactionAndNotify = async ({
  connection,
  transaction,
  successMessage,
  failMessage,
  signTransaction,
  enableSigning = true,
  getIndexerUserData,
  setUserData,
  tradeDetails,
}: {
  connection: Connection;
  transaction: Transaction;
  successMessage: string;
  failMessage: string;
  signTransaction: Function;
  enableSigning: boolean;
  getIndexerUserData?: () => Promise<UserAccount>;
  setUserData?: (userData: UserAccount) => void;
  tradeDetails?: {
    collateralIn?: number;
    sizeUsd?: number;
    collateralToken?: TokenE;
  };
}) => {
  if (!transaction) {
    throw Error("no transaction");
  }
  
  const { txid, rawTransaction } = await sendTransaction({
    connection,
    transaction,
    wallet: { signTransaction },
    enableSigning,
  });

  // Show loading toast
  const toast = createToast({
    message: "Processing transaction...",
    type: "loading",
    txid,
    tradeDetails,
    onClose: () => {},
  });

  try {
    await sendRawTransaction({ connection, txid, rawTransaction });
    
    // Update toast to success
    toast.update({
      message: successMessage || "Transaction confirmed",
      type: "success",
      tradeDetails,
    });

    // Only update user data and close toast if we have the functions
    if (getIndexerUserData && setUserData) {
      try {
        const userData = await getIndexerUserData();
        setUserData(userData);
        // Close toast after successful update
        setTimeout(() => toast.remove(), 3000);
      } catch (error) {
        console.error("Failed to update user data:", error);
        // Keep toast open if update fails
        toast.update({
          message: "Transaction confirmed but position update failed",
          type: "error",
          tradeDetails,
        });
      }
    } else {
      // If no update functions provided, close after 5 seconds
      setTimeout(() => toast.remove(), 5000);
    }
    
  } catch (error: any) {
    // Update toast to error
    toast.update({
      message: error?.message?.includes("timed") 
        ? "Transaction timed out" 
        : (failMessage || "Transaction failed"),
      type: "error",
    });
    
    // Remove toast after delay
    setTimeout(() => toast.remove(), 5000);
    throw error;
  }

  return txid;
};
