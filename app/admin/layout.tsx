import type { Metadata } from "next";
import ReviewManager from "../../components/ReviewManager";
export const metadata: Metadata = { title: "معاينة الإدارة | قمة الاختيار للاستقدام", robots:{index:false,follow:false} };
export default function AdminLayout(){return <ReviewManager/>}
