import { Outfit, Playfair_Display } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const metadata = {
  title: "SleekSpace | Luxury UPVC Interiors & Bespoke Showroom",
  description: "Exquisite, lead-free and 100% recyclable interior installations by SleekSpace. Explore premium modular kitchens, custom wardrobes, TV cabinets, and heavy structural doors.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${playfair.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#faf9f6] text-neutral-900 font-sans">
        {children}
      </body>
    </html>
  );
}
