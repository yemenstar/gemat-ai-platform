"use client";
import { Page } from "../../components/Shell";
import InterviewStudio from "./InterviewStudio";
export default function Interviews() {
  return <Page title={{ ar: "المقابلات المرئية", en: "Video interviews" }} intro={{ ar: "أجرِ المقابلة، واقرأ كل سؤال وجواب بلغتك وبلغة المرشح.", en: "Hold the interview and read every question and answer in your language and the candidate’s." }} limits={{ ar: "المقابلة محاكاة كاملة على جهازك: الطرفان والفيديو والأجوبة أمثلة. لا تُستخدم الكاميرا أو الميكروفون.", en: "The interview is simulated on your device: both people, the video and the answers are examples. Your camera and microphone are not used." }}><InterviewStudio /></Page>;
}
