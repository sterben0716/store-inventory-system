import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Lock, AlertCircle, CheckCircle2, Coffee, UtensilsCrossed, ChefHat } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import useAuthStore from '../../store/authStore';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Real-time validation
  const validateField = (name, value) => {
    switch (name) {
      case 'email':
        if (!value) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return 'Please enter a valid email';
        }
        return '';
      case 'password':
        if (!value) return 'Password is required';
        if (value.length < 6) return 'Password must be at least 6 characters';
        return '';
      default:
        return '';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });

    setErrors(newErrors);
    setTouched({ email: true, password: true });

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await api.post('/auth/login', formData);
      const { user } = response.data.data;

      // Token is now in httpOnly cookie automatically
      login(user); // Don't pass token
      
      setIsSuccess(true);
      toast.success('Login successful!');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      setIsLoading(false);
    }
  };

  const getInputClassName = (fieldName) => {
    const baseClasses = "w-full bg-blue-50/50 backdrop-blur-sm border-2 rounded-lg px-4 py-3 pl-11 transition-all duration-300 outline-none text-gray-800 placeholder:text-gray-500";
    
    if (errors[fieldName] && touched[fieldName]) {
      return `${baseClasses} border-red-400 focus:border-red-500 animate-shake`;
    }
    
    if (touched[fieldName] && !errors[fieldName] && formData[fieldName]) {
      return `${baseClasses} border-emerald-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 focus:shadow-[0_0_20px_rgba(52,211,153,0.15)]`;
    }
    
    return `${baseClasses} border-blue-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:shadow-[0_0_20px_rgba(59,130,246,0.15)]`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 flex">
      {/* Left Side - Branding */}
      <div className={`hidden lg:flex lg:w-1/2 flex-col justify-center items-center p-12 text-white relative overflow-hidden transition-all duration-1000 ${
        mounted ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'
      }`}>
        {/* Decorative background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl animate-blob"></div>
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
        </div>

        {/* Floating icons */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <Coffee 
            className="absolute top-20 left-20 text-white/10 animate-float"
            size={60}
            style={{ animationDelay: '0s', animationDuration: '8s' }}
          />
          <UtensilsCrossed 
            className="absolute top-40 right-32 text-white/10 animate-float"
            size={50}
            style={{ animationDelay: '2s', animationDuration: '10s' }}
          />
          <ChefHat 
            className="absolute bottom-32 left-32 text-white/10 animate-float"
            size={55}
            style={{ animationDelay: '4s', animationDuration: '9s' }}
          />
        </div>

        <div className="relative z-10 max-w-md text-center">
          {/* Logo/Icon */}
          <div className={`inline-flex items-center justify-center w-28 h-28 bg-white/10 backdrop-blur-sm rounded-3xl mb-8 border border-white/20 shadow-2xl transition-all duration-700 delay-200 ${
            mounted ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-75 rotate-12'
          }`}>
            <Coffee className="text-white" size={56} />
          </div>

          {/* Title */}
          <h1 className={`text-5xl font-bold mb-4 tracking-tight transition-all duration-700 delay-300 ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            CAFÉ POS SYSTEM
          </h1>
          
          <p className={`text-xl text-blue-100 mb-8 transition-all duration-700 delay-400 ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            Food & Beverage Management
          </p>

          {/* Description */}
          <div className={`transition-all duration-700 delay-500 ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            <h2 className="text-2xl font-semibold mb-4">Welcome to the Point of Sale Portal</h2>
            <p className="text-blue-100 leading-relaxed mb-8">
              Access order management, inventory tracking, sales reports, and staff management through our secure system. 
              Designed to streamline operations and enhance customer service efficiency.
            </p>

            {/* Status Indicators */}
            {/* <div className="flex items-center justify-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                <span className="text-blue-100">System Online</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse animation-delay-1000"></div>
                <span className="text-blue-100">24/7 Support Available</span>
              </div>
            </div> */}
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
        <div className={`w-full max-w-md transition-all duration-1000 delay-300 ${
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}>
          {/* Login Card */}
          <div className="relative bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-8 lg:p-10 border border-blue-100/50">
            {/* Subtle inner glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 to-transparent rounded-2xl pointer-events-none"></div>
            
            <div className="relative z-10">
              {/* Mobile Logo - Only visible on small screens */}
              <div className="lg:hidden text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl mb-3 shadow-lg">
                  <Coffee className="text-white" size={32} />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">CAFÉ POS</h2>
              </div>

              {/* Header */}
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Sign In</h2>
                <p className="text-gray-500">Welcome back! Please enter your credentials</p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <User 
                      className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-300 ${
                        errors.email && touched.email ? 'text-red-400' :
                        touched.email && !errors.email && formData.email ? 'text-emerald-500' :
                        'text-gray-400'
                      }`}
                      size={20}
                    />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={getInputClassName('email')}
                      placeholder="Enter your Email"
                      aria-label="Email Address"
                      aria-invalid={errors.email && touched.email ? 'true' : 'false'}
                      aria-describedby={errors.email && touched.email ? 'email-error' : undefined}
                    />
                    {touched.email && !errors.email && formData.email && (
                      <CheckCircle2 
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-500 animate-scale-in"
                        size={20}
                      />
                    )}
                  </div>
                  {errors.email && touched.email && (
                    <div 
                      id="email-error"
                      className="flex items-center gap-1.5 mt-2 text-red-500 text-sm animate-slide-down"
                      role="alert"
                    >
                      <AlertCircle size={14} />
                      <span>{errors.email}</span>
                    </div>
                  )}
                </div>

                {/* Password Field */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock 
                      className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-300 ${
                        errors.password && touched.password ? 'text-red-400' :
                        touched.password && !errors.password && formData.password ? 'text-emerald-500' :
                        'text-gray-400'
                      }`}
                      size={20}
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={getInputClassName('password')}
                      placeholder="Enter your password"
                      aria-label="Password"
                      aria-invalid={errors.password && touched.password ? 'true' : 'false'}
                      aria-describedby={errors.password && touched.password ? 'password-error' : undefined}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-all duration-300 hover:scale-110"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff size={20} className="animate-fade-in" />
                      ) : (
                        <Eye size={20} className="animate-fade-in" />
                      )}
                    </button>
                  </div>
                  {errors.password && touched.password && (
                    <div 
                      id="password-error"
                      className="flex items-center gap-1.5 mt-2 text-red-500 text-sm animate-slide-down"
                      role="alert"
                    >
                      <AlertCircle size={14} />
                      <span>{errors.password}</span>
                    </div>
                  )}
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer transition-all"
                      aria-label="Remember me"
                    />
                    <span className="text-gray-600 group-hover:text-gray-800 transition-colors">
                      Remember me
                    </span>
                  </label>
                  <a 
                    href="#" 
                    className="text-blue-600 hover:text-blue-700 transition-colors hover:underline font-medium"
                  >
                    Forgot password?
                  </a>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading || isSuccess}
                  className={`w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3.5 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                    isSuccess ? 'bg-gradient-to-r from-emerald-500 to-emerald-600' : ''
                  }`}
                  aria-label={isLoading ? 'Signing in' : isSuccess ? 'Sign in successful' : 'Sign in'}
                >
                  <span className="flex items-center justify-center gap-2">
                    {isLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span>Signing in...</span>
                      </>
                    ) : isSuccess ? (
                      <>
                        <CheckCircle2 className="animate-scale-in" size={20} />
                        <span>Success!</span>
                      </>
                    ) : (
                      <span>Sign In</span>
                    )}
                  </span>
                </button>
              </form>

              {/* Support Link */}
              <p className="text-center text-gray-500 text-sm mt-6">
                Need help accessing your account?{' '}
                <a href="#" className="text-blue-600 hover:text-blue-700 font-medium hover:underline">
                  Contact IT Support
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
          20%, 40%, 60%, 80% { transform: translateX(4px); }
        }

        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.1; }
          50% { transform: translateY(-20px) rotate(5deg); opacity: 0.15; }
        }

        @keyframes scale-in {
          0% { transform: scale(0); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }

        @keyframes slide-down {
          0% { transform: translateY(-8px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }

        @keyframes fade-in {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }

        .animate-shake {
          animation: shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        }

        .animate-blob {
          animation: blob 7s infinite;
        }

        .animation-delay-1000 {
          animation-delay: 1s;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }

        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }

        .animate-slide-down {
          animation: slide-down 0.3s ease-out;
        }

        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default Login;