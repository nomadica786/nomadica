import Link from "next/link";
import Image from "next/image";

export function ImageBanner({
  image, href
}: {
  image: string;
  href: string;
}) {
  const isYoutubeBanner = image.includes("youtube");
  const aspect = isYoutubeBanner ? "2000/923" : "1536/454";
  const minHeightClass = isYoutubeBanner
    ? "min-h-[170px] sm:min-h-[290px] md:min-h-[350px] lg:min-h-[470px] xl:min-h-[590px] 2xl:min-h-[700px]"
    : "min-h-[110px] sm:min-h-[180px] md:min-h-[220px] lg:min-h-[300px] xl:min-h-[370px] 2xl:min-h-[450px]";

  return (
    <section
      className={`relative w-full overflow-hidden bg-black ${minHeightClass}`}
      style={{
        aspectRatio: aspect,
      }}
    >
      <Link href={href} style={{ position: "relative", display: "block", width: "100%", height: "100%" }}>
        <Image
          src={image}
          alt=""
          fill
          sizes="100vw"
          style={{
            objectFit: "cover",
            objectPosition: "center"
          }}
        />
      </Link>
    </section>
  );
}
