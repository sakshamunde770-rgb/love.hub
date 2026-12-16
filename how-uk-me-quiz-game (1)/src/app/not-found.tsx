import Link from "next/link";
import { CatGirl4DStage } from "@/components/CatGirl4DStage";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center gap-5 py-8">
      <CatGirl4DStage
        mood="shy"
        size="sm"
        speechText="Oopsie! Ye quiz link nahi mila — naya bana lo ya home jao!"
        subBadge="404 Not Found"
      />
      <div className="space-y-2 max-w-md">
        <h1 className="font-display text-3xl font-bold text-[#23192D]">
          Quiz Link Not Found
        </h1>
        <p className="text-sm text-[#6B5B7B]">
          This &ldquo;how uk me ?&rdquo; link might have expired or the code had a typo.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="tactile-btn-primary rounded-full px-6 py-3 text-sm font-display font-bold"
        >
          Back to Home
        </Link>
        <Link
          href="/create"
          className="tactile-btn-secondary rounded-full px-6 py-3 text-sm font-bold"
        >
          Create My Quiz
        </Link>
      </div>
    </div>
  );
}
