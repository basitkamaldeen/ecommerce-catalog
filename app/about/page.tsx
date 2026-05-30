export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">About Us</h1>
          <p className="text-xl text-slate-600">Your trusted partner in premium shopping</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900 mb-3">Our Story</h2>
            <p className="text-slate-600 leading-relaxed">
              Founded in 2024, LuxeStore was born from a simple idea: make premium products accessible to everyone. 
              We curate the finest selection of quality items from around the world, ensuring every purchase brings joy and satisfaction.
            </p>
          </div>
          
          <div>
            <h2 className="text-2xl font-semibold text-slate-900 mb-3">Our Mission</h2>
            <p className="text-slate-600 leading-relaxed">
              To provide an exceptional shopping experience with carefully selected products, competitive prices, 
              and unmatched customer service. We believe in building lasting relationships with our customers.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 pt-6">
            <div className="text-center p-4">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">🎯</span>
              </div>
              <h3 className="font-semibold text-slate-900">Quality First</h3>
              <p className="text-sm text-slate-600 mt-1">Rigorous quality checks</p>
            </div>
            <div className="text-center p-4">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">⚡</span>
              </div>
              <h3 className="font-semibold text-slate-900">Fast Shipping</h3>
              <p className="text-sm text-slate-600 mt-1">Delivery within 3-5 days</p>
            </div>
            <div className="text-center p-4">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">💬</span>
              </div>
              <h3 className="font-semibold text-slate-900">24/7 Support</h3>
              <p className="text-sm text-slate-600 mt-1">Always here to help</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}