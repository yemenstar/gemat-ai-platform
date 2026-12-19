import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
 title: "شركة قمة الاختيار للاستقدام | GEMAT ALEKHTIAR",
 description: "شركة قمة الاختيار للاستقدام — خدمات الاستقدام من الفلبين وإثيوبيا وبنجلاديش.",
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
