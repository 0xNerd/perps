'use client'

export const dynamic = 'force-dynamic'

// Pre-calculate static positions
const DOTS = Array.from({ length: 20 }, (_, i) => ({
  top: `${((i * 17) % 100)}%`,
  left: `${((i * 23) % 100)}%`,
  duration: `${5 + ((i * 13) % 10)}s`
}));

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-[#131920] relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 -left-1/4 w-[600px] h-[600px] bg-orange-500/10 rounded-full blur-[128px] animate-pulse" />
        <div className="absolute bottom-1/4 -right-1/4 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[128px] animate-pulse" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center">
        {/* 404 Large Text */}
        <div className="text-[150px] md:text-[200px] font-bold text-white/5 leading-none select-none">
          404
        </div>

        {/* Main Content - Positioned over the 404 */}
        <div className="flex flex-col items-center -mt-20 md:-mt-24">
          <div className="w-20 h-20 bg-orange-500/10 rounded-full flex items-center justify-center mb-6 animate-bounce">
            <svg className="w-10 h-10 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-purple-500 text-center">
            Oops! Page Not Found
          </h1>
          
          <p className="text-lg mb-8 text-white/60 text-center max-w-md">
            Looks like you've ventured into uncharted territory. Let's get you back to safety.
          </p>

          <a 
            href="/" 
            className="group relative px-8 py-3 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600 transition-all duration-300 hover:scale-105"
          >
            <div className="absolute inset-0 bg-orange-500/20 rounded-xl blur-md transition-all duration-300 group-hover:blur-xl group-hover:scale-110" />
            <span className="relative">Return to Base</span>
          </a>
        </div>
      </div>

      {/* Animated dots in background */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        {DOTS.map((dot, i) => (
          <div 
            key={i}
            className="absolute w-1 h-1 bg-white/10 rounded-full"
            style={{
              top: dot.top,
              left: dot.left,
              animation: `float ${dot.duration} linear infinite`
            }}
          />
        ))}
      </div>

      <style jsx>{`
        @keyframes float {
          0% { transform: translate(0, 0) }
          50% { transform: translate(20px, 20px) }
          100% { transform: translate(0, 0) }
        }
      `}</style>
    </div>
  )
} 