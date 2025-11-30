import Link from "next/link";
import { LayoutList, ArrowRight, UserPlus, LogIn } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      
      {/* Card Container */}
      <div className="bg-white p-10 rounded-3xl shadow-xl border border-gray-100 max-w-lg w-full text-center transform transition-all hover:scale-[1.01]">
        
        {/* Hero Icon */}
        <div className="bg-indigo-50 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-sm">
          <LayoutList className="text-indigo-600 w-10 h-10" />
        </div>

        {/* Headlines */}
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
          TaskMaster
        </h1>
        <p className="text-gray-500 text-lg mb-10 leading-relaxed">
          The simple, elegant way to organize your life. <br/>
          Manage tasks, stay productive, and get things done.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col gap-4">
          <Link 
            href="/register" 
            className="group bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-4 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-3 shadow-md hover:shadow-lg"
          >
            <UserPlus className="w-5 h-5" />
            Get Started for Free
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link 
            href="/login" 
            className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 px-6 py-4 rounded-xl font-semibold text-lg transition-all flex items-center justify-center gap-3 hover:border-gray-300"
          >
            <LogIn className="w-5 h-5 text-gray-400" />
            I already have an account
          </Link>
        </div>

        {/* Footer */}
        <div className="mt-10 pt-6 border-t border-gray-100">
          <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">
            Powered by Next.js & Neon DB
          </p>
        </div>
      </div>
    </main>
  );
}