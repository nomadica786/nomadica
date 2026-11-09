"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loaded] = useState(true);
  const bannerImages = [
    "/Main Banner 1.jpg",
    "/Main Banner 2.jpg",
    "/Main Banner 4.jpg"
  ];

  // removed immediate setState in effect to avoid cascading renders
  // Autoplay slideshow
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [bannerImages.length]);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + bannerImages.length) % bannerImages.length);
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % bannerImages.length);
  };

  const router = useRouter();

  return (
    <section
      className="min-h-[140px] sm:min-h-[250px] md:min-h-[400px] lg:min-h-[450px]"
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "2000/695",
        overflow: "hidden",
        marginTop: 0,
        backgroundColor: "#000000",
      }}
    >
      <div
        onClick={() => router.push("/shop")}
        style={{
          display: "flex",
          width: `${bannerImages.length * 100}%`,
          height: "100%",
          transform: `translateX(-${currentSlide * (100 / bannerImages.length)}%)`,
          transition: "transform 1.0s cubic-bezier(0.4, 0, 0.2, 1)",
          cursor: "pointer",
        }}
      >
        {bannerImages.map((img, index) => (
          <div
            key={img}
            style={{
              position: "relative",
              width: `${100 / bannerImages.length}%`,
              height: "100%",
              flexShrink: 0,
            }}
          >
            <Image
              src={img}
              alt={`Nomadica Banner ${index + 1}`}
              fill
              priority={index === 0}
              sizes="100vw"
              style={{
                objectFit: "cover",
                objectPosition: "center",
              }}
            />
          </div>
        ))}
      </div>

      {/* 2. Gradient Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 2,
          pointerEvents: "none",
        }}
      />

      {/* 3. Logo Overlay inside Hero */}
      <div
        style={{
          position: "absolute",
          top: "1.5rem",
          left: "1.5rem",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          color: "#FFFFFF",
          zIndex: 10,
        }}
      >
      </div>

      {/* 4. Navigation Buttons (Left/Right Arrows) */}
      <button
        onClick={handlePrev}
        className="w-8 h-8 md:w-12 md:h-12 flex items-center justify-center"
        style={{
          position: "absolute",
          left: "1rem",
          top: "50%",
          transform: "translateY(-50%)",
          borderRadius: "50%",
          backgroundColor: "#FFFFFF",
          border: "none",
          cursor: "pointer",
          zIndex: 20,
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          transition: "transform 0.2s ease, background-color 0.2s ease",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.transform = "translateY(-50%) scale(1.08)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.transform = "translateY(-50%) scale(1)";
        }}
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-4 h-4 md:w-6 md:h-6" color="#1E1E1E" />
      </button>

      <button
        onClick={handleNext}
        className="w-8 h-8 md:w-12 md:h-12 flex items-center justify-center"
        style={{
          position: "absolute",
          right: "1rem",
          top: "50%",
          transform: "translateY(-50%)",
          borderRadius: "50%",
          backgroundColor: "#FFFFFF",
          border: "none",
          cursor: "pointer",
          zIndex: 20,
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          transition: "transform 0.2s ease, background-color 0.2s ease",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.transform = "translateY(-50%) scale(1.08)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.transform = "translateY(-50%) scale(1)";
        }}
        aria-label="Next slide"
      >
        <ChevronRight className="w-4 h-4 md:w-6 md:h-6" color="#1E1E1E" />
      </button>

      {/* 5. Center-Right Content Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-end",
          padding: "clamp(1rem, 4vw, 4rem)",
          paddingRight: "clamp(1.5rem, 8vw, 5rem)",
          zIndex: 10,
          textAlign: "left",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            maxWidth: "600px",
            opacity: loaded ? 1 : 0,
            transform: loaded ? "translateY(0)" : "translateY(30px)",
            transition: "opacity 0.9s ease 0.4s, transform 0.9s ease 0.4s",
            pointerEvents: "auto",
          }}
        >
        </div>
      </div>

      {/* 6. Slide Indicator Dots */}
      <div
        className="bottom-3 md:bottom-6"
        style={{
          position: "absolute",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: "0.75rem",
          zIndex: 20,
        }}
      >
        {bannerImages.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              backgroundColor: currentSlide === index ? "#E65A00" : "rgba(255, 255, 255, 0.5)",
              border: "none",
              cursor: "pointer",
              transition: "all 0.3s ease",
              padding: 0,
            }}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
