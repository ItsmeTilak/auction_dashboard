import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-[#FFF9F2] text-[#0F172A] flex items-center justify-center px-4">
      <div className="max-w-lg text-center space-y-6">
        <p className="text-sm uppercase tracking-[0.4em] text-[#94A3B8]">
          404
        </p>
        <h1 className="text-4xl font-semibold">This route missed the auction.</h1>
        <p className="text-[#475467]">
          The page you’re looking for doesn’t exist or has been moved. Use the button below to
          return to the command center.
        </p>
        <Button
          asChild
          size="lg"
          className="rounded-full bg-[#F97316] px-6 text-white hover:bg-[#ea6b12]"
        >
          <Link to="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;