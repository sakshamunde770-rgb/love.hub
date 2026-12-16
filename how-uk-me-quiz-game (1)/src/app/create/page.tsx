import type { Metadata } from "next";
import { CreateQuizClient } from "@/components/CreateQuizClient";

export const metadata: Metadata = {
  title: "Create Your Own Quiz",
  description:
    "Create your custom 10-question 'how uk me ?' Instagram friendship quiz hosted by our cute 4D cat-outfit girl!",
};

export default function CreatePage() {
  return <CreateQuizClient />;
}
