export const poolConfigs = {
  "cluster_urls": {
    "devnet": "https://api.devnet.solana.com",
    "localnet": "http://127.0.0.1:8899",
    "mainnet": "https://api.mainnet-beta.solana.com",
    "testnet": "http://api.testnet.rpcpool.com"
  },
  "pools": [
    {
      "programId": "veLAzXP3zeCYWFq2UkAZcybWu7GTvVpGhkkj6Mn5dZ5",
      "cluster": "devnet",
      "poolName": "TestPool2",
      "poolAddress": "BPQWPxvnkpBoYJ8gPUb4NPhk1jU1GrxfhEChjJwM5Eob",
      "lpTokenMint": "FuDvJ444n3uL6cCTCr2Qgj5mEMmYf6fr1VNwDo7C1C6D",
      "lpDecimals": 6,
      "lpSymbol": "VLP",
      "perpetuals": "D5FyNg5yB2ctiG3Hn9H8eczNgXQ9kUNTqFBCdb9zWwQx",
      "treasury": "D8bs54noaaGWcnKibFs7PbwM4rG5TWjTXrK6tXWbeKnA",
      "tokens": [
        {
          "symbol": "USDC",
          "mintKey": "35yyjCKFcWhyXwS5be2MX6DKtoUV82CYGGyii3uWCGmm",
          "decimals": 6,
          "isStable": true,
          "pythTicker" : "Crypto.USDC/USD",
          "pythId" : "eaa020c61cc479712813461ce153894a96a6c00b21ed0cfc2798d1f9a9e9c94a"
        },
        {
          "symbol": "BTC",
          "mintKey": "6M36r5PMf7K4anSk9RzFAgFkEZSYWDM1kPqp7ARwzDMz",
          "decimals": 8,
          "isStable": false,
          "pythTicker" : "Crypto.BTC/USD",
          "pythId" : "e62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43"
        },
      ],
      "custodies": [
        {
          "custodyAccount": "83Mobqn9XpfKiMNcFRFV46u5fbLboYx6iUS6zdwF6cH1",
          "tokenAccount": "5nbTCgq9dz1ZdDN9VKzdxyaKLsocd6ozWcUwkrDNDHvq",
          "symbol": "USDC",
          "mintKey": "35yyjCKFcWhyXwS5be2MX6DKtoUV82CYGGyii3uWCGmm",
          "decimals": 6,
          "isStable": true,
          "intOracleAddress": "6APHC5TVyidgi3S3xZ2BgYXNQCPwQWyv4v219oGPobbC",
          "extOracleAddress": "Dpw1EAVrSB1ibxiDQyTAW6Zip3J4Btk2x4SgApQCeFbX"
        },
        {
          "custodyAccount": "8xi1FByAHhaXpKzzAkS294QR8BktmYEHFZQ9qKmZf1jE",
          "tokenAccount": "AQduDXXysGZFxpY9Wwy3KjWheZYcUYdwV1Rrf9bHoMwH",
          "symbol": "BTC",
          "mintKey": "6M36r5PMf7K4anSk9RzFAgFkEZSYWDM1kPqp7ARwzDMz",
          "decimals": 8,
          "isStable": false,
          "intOracleAddress": "Hn1b1at7NcvKwQpMwRXJXZco8wWCH8UVvJJBsRbTp6e1",
          "extOracleAddress": "4cSM2e6rvbGQUFiJbqytoVMi5GgghSMr8LwVrT9VPSPo"
        },
      ]
    }
  ]
}