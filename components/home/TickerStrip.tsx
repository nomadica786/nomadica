export function TickerStrip() {
  return (
    <div 
      style={{ 
        width: "100%", 
        overflow: "hidden", 
        backgroundColor: "#FFFFFF",
        borderTop: "1px solid rgba(0,0,0,0.04)",
        borderBottom: "1px solid rgba(0,0,0,0.04)",
        position: "relative" 
      }}
    >
      <div 
        style={{ 
          display: "flex", 
          width: "max-content",
          animation: "marquee-right-strip 25s linear infinite" 
        }}
      >
        {[1, 2, 3, 4].map((num) => (
          <img 
            key={num}
            src="/Strip.jpg" 
            alt="Nomadica Ticker Strip" 
            style={{ 
              height: "60px",
              width: "auto",
              objectFit: "contain"
            }} 
          />
        ))}
      </div>

      <style>{`
        @keyframes marquee-right-strip {
          0% {
            transform: translateX(-50%);
          }
          100% {
            transform: translateX(0%);
          }
        }
      `}</style>
    </div>
  );
}
