'use client'
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function NavigationMenu() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <div className="hidden sm:block">
      <nav className="relative flex items-center justify-center gap-4">
        <Link 
          href="/copy" 
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            isActive('/swap') ? 'bg-gray-100/10' : 'hover:bg-gray-100/5'
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4.757 8.822v-2.82a.75.75 0 0 1 .75-.751h2.656l-.209 1.081a.42.42 0 0 0 .717.299l.754-.753 1.452-1.453a.425.425 0 0 0 .125-.299.424.424 0 0 0-.125-.297L9.425 2.377l-.754-.753a.42.42 0 0 0-.717.298l.209 1.082h-3.55A2.103 2.103 0 0 0 2.51 5.107v3.762c0 .631.522 1.141 1.158 1.122.615-.018 1.09-.554 1.09-1.17Z" fill="currentColor"/>
            <path d="M11.243 7.179v2.82a.75.75 0 0 1-.75.75H7.838l.208-1.081a.42.42 0 0 0-.717-.299l-.754.754-1.452 1.452a.425.425 0 0 0-.125.299c0 .107.043.213.125.297l1.452 1.453.754.753a.42.42 0 0 0 .717-.299l-.208-1.081h3.55a2.103 2.103 0 0 0 2.102-2.104V7.133c0-.632-.522-1.142-1.158-1.123-.615.018-1.089.554-1.089 1.17Z" fill="currentColor"/>
          </svg>
          <span className="text-sm font-semibold">Copy</span>
        </Link>

        <Link 
          href="/trade" 
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            isActive('/trade') ? 'bg-gray-100/10' : 'hover:bg-gray-100/5'
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14.944 1.765c-.084-.09-.212-.136-.374-.136h-.047l-2.47.116c-.11.006-.261.012-.38.13a.433.433 0 0 0-.09.134c-.122.264.05.436.13.517l.207.209c.142.145.287.29.432.432L7.371 8.151 5.133 5.913a.711.711 0 0 0-1.007 0L1.145 8.892a.711.711 0 0 0 0 1.007l.133.133a.712.712 0 0 0 1.007 0L4.628 7.69l2.238 2.238a.712.712 0 0 0 1.01 0l5.62-5.62.636.633c.075.075.18.18.34.18a.42.42 0 0 0 .202-.055.553.553 0 0 0 .122-.09c.125-.125.148-.285.154-.41.023-.534.05-1.068.075-1.605l.038-.804c.009-.168-.029-.299-.119-.392Z" fill="currentColor"/>
          </svg>
          <span className="text-sm font-semibold">Perps</span>
        </Link>

        <Link 
          href="/earn" 
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            isActive('/earn') ? 'bg-gray-100/10' : 'hover:bg-gray-100/5'
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M8.002 1.25a6.751 6.751 0 0 1 5.25 2.505V3.2a.75.75 0 0 1 1.5 0v2.04a1.11 1.11 0 0 1-1.11 1.11h-2.04a.75.75 0 0 1 0-1.5h.602a5.251 5.251 0 0 0-4.202-2.1 5.25 5.25 0 0 0-5.224 4.724.75.75 0 1 1-1.493-.148A6.75 6.75 0 0 1 8.002 1.25Z" fill="currentColor"/>
          </svg>
          <span className="text-sm font-semibold">Earn</span>
        </Link>
      </nav>
    </div>
  );
} 