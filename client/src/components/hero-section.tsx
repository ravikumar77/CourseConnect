import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function HeroSection() {
  return (
    <section className="hero-gradient bg-gradient-to-br from-blue-600 to-blue-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Master New Skills with 
            <span className="text-yellow-300"> Expert Training</span>
          </h1>
          <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
            Join thousands of learners advancing their careers through our comprehensive courses and live training sessions from industry experts.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/courses">
              <Button 
                size="lg" 
                className="bg-white text-primary hover:bg-gray-100 px-8 py-3 text-lg font-semibold"
                data-testid="button-explore-courses"
              >
                Explore Courses
              </Button>
            </Link>
            <Link href="/live-sessions">
              <Button 
                size="lg" 
                variant="outline" 
                className="border-2 border-white text-white hover:bg-white hover:text-primary px-8 py-3 text-lg font-semibold"
                data-testid="button-live-sessions"
              >
                Live Sessions
              </Button>
            </Link>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            <div className="text-center">
              <div className="text-3xl font-bold text-white" data-testid="stat-courses">500+</div>
              <div className="text-blue-200">Active Courses</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white" data-testid="stat-students">25,000+</div>
              <div className="text-blue-200">Happy Students</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white" data-testid="stat-instructors">150+</div>
              <div className="text-blue-200">Expert Instructors</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
