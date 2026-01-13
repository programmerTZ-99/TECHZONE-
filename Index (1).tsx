import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useWishlist } from "@/contexts/WishlistContext";
import { Mail, Phone, MapPin, MessageSquare, Wrench, Monitor, Download, Shield, Globe, Star, AlertCircle, Heart, Quote, ShoppingCart, Plus, Minus, X, Video, MapPinned } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import systemMaintenance from "@/assets/system-maintenance.png";
import windowsInstallation from "@/assets/windows-installation.png";
import appInstallation from "@/assets/app-installation.png";
import appPatching from "@/assets/app-patching.png";
import remoteSupport from "@/assets/remote-support.png";
import itConsultation from "@/assets/it-consultation.png";
import cpuBackground from "@/assets/cpu-background.png";
import cctvInstallation from "@/assets/cctv-installation.png";
import networkSecurity from "@/assets/network-security.png";
import emailCreation from "@/assets/email-creation.png";
import appleIdSetup from "@/assets/apple-id-setup.png";
import itManagement from "@/assets/it-management.png";
import { ServiceRating } from "@/components/ServiceRating";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { Helmet } from "react-helmet";
import Footer from "@/components/Footer";
import { PromoCard } from "@/components/PromoCard";
import { ShareButtons } from "@/components/ShareButtons";

// Form validation schema
const formSchema = z.object({
  name: z.string()
    .trim()
    .min(1, { message: "Name is required" })
    .max(100, { message: "Name must be less than 100 characters" }),
  email: z.string()
    .trim()
    .email({ message: "Invalid email address" })
    .max(255, { message: "Email must be less than 255 characters" }),
  phone: z.string()
    .trim()
    .min(10, { message: "Phone number must be at least 10 characters" })
    .max(20, { message: "Phone number must be less than 20 characters" }),
  service: z.string()
    .trim()
    .min(1, { message: "Service type is required" })
    .max(100, { message: "Service type must be less than 100 characters" }),
  deliveryType: z.union([z.literal("onsite"), z.literal("remote")]),
  message: z.string()
    .trim()
    .min(1, { message: "Message is required" })
    .max(1000, { message: "Message must be less than 1000 characters" }),
});

// Suggestion validation schema
const suggestionSchema = z.object({
  name: z.string()
    .trim()
    .min(1, { message: "Name is required" })
    .max(100, { message: "Name must be less than 100 characters" }),
  email: z.string()
    .trim()
    .email({ message: "Invalid email address" })
    .max(255, { message: "Email must be less than 255 characters" })
    .optional()
    .or(z.literal("")),
  message: z.string()
    .trim()
    .min(1, { message: "Your feedback is required" })
    .max(1000, { message: "Feedback must be less than 1000 characters" }),
});

const Index = () => {
  const { toast } = useToast();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    deliveryType: "",
    message: "",
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  
  const [suggestionData, setSuggestionData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [suggestionErrors, setSuggestionErrors] = useState<Record<string, string>>({});
  const [isSubmittingSuggestion, setIsSubmittingSuggestion] = useState(false);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [serviceRatings, setServiceRatings] = useState<any[]>([]);
  const [dbServices, setDbServices] = useState<any[]>([]);
  const [cart, setCart] = useState<Array<{ service: string; price: number; quantity: number }>>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [paymentType, setPaymentType] = useState<"mobile" | "cash">("mobile");
  const [selectedServiceForRating, setSelectedServiceForRating] = useState<string | null>(null);
  const [showTopRatedOnly, setShowTopRatedOnly] = useState(false);

  // Track page view for analytics
  useEffect(() => {
    const trackPageView = async () => {
      try {
        await supabase.from('page_views').insert({
          page_url: window.location.pathname,
          referrer: document.referrer || null,
          user_agent: navigator.userAgent,
        });
      } catch (error) {
        console.error('Error tracking page view:', error);
      }
    };
    
    trackPageView();
  }, []);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      const [suggestionsData, ratingsData, servicesData] = await Promise.all([
        supabase.from('suggestions').select('*').order('created_at', { ascending: false }).limit(6),
        supabase.from('service_ratings').select('*').order('created_at', { ascending: false }),
        supabase.from('services').select('*').eq('is_active', true).order('category', { ascending: true })
      ]);
      
      if (suggestionsData.data) setTestimonials(suggestionsData.data);
      if (ratingsData.data) setServiceRatings(ratingsData.data);
      if (servicesData.data) setDbServices(servicesData.data);
    };
    
    fetchData();
  }, []);

  const refreshRatings = async () => {
    const { data } = await supabase
      .from('service_ratings')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data) setServiceRatings(data);
  };

  const getServiceRatings = (serviceName: string) => {
    return serviceRatings.filter(r => r.service_name === serviceName);
  };

  const getAverageRating = (serviceName: string) => {
    const ratings = getServiceRatings(serviceName);
    if (ratings.length === 0) return { average: 0, display: "0.0" };
    const sum = ratings.reduce((acc: number, r: any) => acc + r.rating, 0);
    const average = sum / ratings.length;
    return { average, display: average.toFixed(1) };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form data
    const result = formSchema.safeParse(formData);
    
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0].toString()] = err.message;
        }
      });
      setValidationErrors(errors);
      toast({
        title: "Validation Error",
        description: "Please check the form for errors.",
        variant: "destructive",
      });
      return;
    }
    
    setValidationErrors({});
    
    // Properly encode all URL parameters to prevent injection
    const deliveryTypeLabel = formData.deliveryType === "onsite" ? "On-Site Service" : "Remote Service";
    const whatsappMessage = `Hello! Service Request from ${encodeURIComponent(formData.name)}%0A%0AEmail: ${encodeURIComponent(formData.email)}%0APhone: ${encodeURIComponent(formData.phone)}%0AService: ${encodeURIComponent(formData.service)}%0ADelivery Type: ${encodeURIComponent(deliveryTypeLabel)}%0A%0AMessage: ${encodeURIComponent(formData.message)}`;
    window.open(`https://wa.me/255682527180?text=${whatsappMessage}`, '_blank');
    
    toast({
      title: "Request Sent!",
      description: "We'll contact you shortly via WhatsApp.",
    });
    
    setFormData({ name: "", email: "", phone: "", service: "", deliveryType: "", message: "" });
  };

  const handleSuggestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate suggestion data
    const result = suggestionSchema.safeParse(suggestionData);
    
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0].toString()] = err.message;
        }
      });
      setSuggestionErrors(errors);
      toast({
        title: "Validation Error",
        description: "Please check the form for errors.",
        variant: "destructive",
      });
      return;
    }
    
    setSuggestionErrors({});
    setIsSubmittingSuggestion(true);
    
    try {
      const { error } = await (supabase as any)
        .from('suggestions')
        .insert({
          name: suggestionData.name,
          email: suggestionData.email || null,
          message: suggestionData.message,
        });
      
      if (error) throw error;
      
      toast({
        title: "Thank You!",
        description: "Your appreciation and suggestions have been received. We truly value your feedback!",
      });
      
      setSuggestionData({ name: "", email: "", message: "" });
      
      // Refresh testimonials to show the new feedback
      const { data } = await supabase
        .from('suggestions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(6);
      
      if (data) {
        setTestimonials(data);
      }
    } catch (error) {
      console.error('Error submitting suggestion:', error);
      toast({
        title: "Error",
        description: "Failed to submit your feedback. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingSuggestion(false);
    }
  };

  const services = [
    {
      icon: <Monitor className="h-8 w-8" />,
      image: systemMaintenance,
      title: "System Maintenance",
      description: "Complete system diagnostics, optimization, and regular maintenance to keep your devices running smoothly.",
      price: 30000,
      features: [
        "Virus and malware removal",
        "System performance optimization",
        "Hard drive cleanup and defragmentation",
        "Registry cleaning and repair",
        "Hardware diagnostics and testing",
        "Software updates and driver installation"
      ],
      appreciation: "Thank you for trusting us to keep your systems running at peak performance!"
    },
    {
      icon: <Download className="h-8 w-8" />,
      image: windowsInstallation,
      title: "Windows Installation",
      description: "Professional Windows OS installation and configuration for optimal performance and security.",
      price: 25000,
      features: [
        "Windows 8 / 8.1 Professional",
        "Windows 10 (Home, Pro, Enterprise)",
        "Windows 11 (All editions)",
        "Custom driver installation",
        "System activation and licensing",
        "Post-installation optimization"
      ],
      appreciation: "We appreciate your choice in letting us handle your Windows installation needs!"
    },
    {
      icon: <Wrench className="h-8 w-8" />,
      image: appInstallation,
      title: "Application Installation",
      description: "Expert installation and setup of applications, ensuring compatibility and proper configuration.",
      price: 15000,
      features: [
        "Microsoft Office Suite installation",
        "Creative software (Adobe, AutoCAD)",
        "Antivirus and security software",
        "Business applications setup",
        "Developer tools configuration",
        "Custom software deployment"
      ],
      appreciation: "Thank you for allowing us to streamline your software installation process!"
    },
    {
      icon: <Shield className="h-8 w-8" />,
      image: appPatching,
      title: "Application Patching",
      description: "Keep your software up-to-date with the latest security patches and performance improvements.",
      price: 25000,
      features: [
        "Security vulnerability patching",
        "Critical update installation",
        "Software version upgrades",
        "Compatibility testing",
        "Rollback support if needed",
        "Scheduled patching services"
      ],
      appreciation: "We value your commitment to keeping your systems secure and up-to-date!"
    },
    {
      icon: <Globe className="h-8 w-8" />,
      image: remoteSupport,
      title: "Remote Support",
      description: "Professional remote IT support available worldwide, solving issues from anywhere.",
      price: 15000,
      features: [
        "Real-time screen sharing assistance",
        "Remote troubleshooting and diagnostics",
        "Software installation remotely",
        "System configuration support",
        "24/7 emergency support available",
        "Global coverage for all time zones"
      ],
      appreciation: "Thank you for trusting us to support you from anywhere in the world!"
    },
    {
      icon: <MessageSquare className="h-8 w-8" />,
      image: itConsultation,
      title: "IT Consultation",
      description: "Expert advice on technology solutions tailored to your specific needs and budget.",
      price: 10000,
      features: [
        "Technology strategy planning",
        "Hardware and software recommendations",
        "Network infrastructure design",
        "Security assessment and planning",
        "Budget optimization strategies",
        "Digital transformation guidance"
      ],
      appreciation: "We appreciate your trust in our expertise to guide your technology decisions!"
    },
    {
      icon: <Video className="h-8 w-8" />,
      image: cctvInstallation,
      title: "CCTV Installation & Setup",
      description: "Professional CCTV camera installation and configuration service for comprehensive surveillance solutions.",
      price: 25000,
      priceRange: "25,000 - 50,000",
      features: [
        "IP cameras and DVR/NVR setup",
        "Remote viewing access configuration",
        "Night vision cameras installation",
        "Motion detection setup",
        "Secure storage solutions",
        "24/7 monitoring capability with mobile app"
      ],
      appreciation: "Thank you for trusting us to secure your property with professional surveillance systems!"
    },
    {
      icon: <Shield className="h-8 w-8" />,
      image: networkSecurity,
      title: "Network Security Management",
      description: "Comprehensive network security setup and management service with enterprise-grade protection.",
      price: 35000,
      priceRange: "35,000 - 50,000",
      features: [
        "Firewall configuration",
        "Intrusion detection systems (IDS)",
        "VPN setup for secure remote access",
        "Network segmentation and malware protection",
        "Security policy implementation",
        "Monthly security reports and audits"
      ],
      appreciation: "We appreciate your commitment to protecting your business with robust network security!"
    },
    {
      icon: <Mail className="h-8 w-8" />,
      image: emailCreation,
      title: "Email Account Creation & Setup",
      description: "Professional email account creation and configuration service for personal and business use.",
      price: 15000,
      features: [
        "Gmail account creation and setup",
        "Outlook/Hotmail account configuration",
        "Professional email setup (domain-based)",
        "Email client configuration (Outlook, Thunderbird)",
        "Email signature setup",
        "Mobile email sync setup"
      ],
      appreciation: "Thank you for choosing us to set up your professional email communications!"
    },
    {
      icon: <Phone className="h-8 w-8" />,
      image: appleIdSetup,
      title: "Apple ID & iCloud Setup",
      description: "Complete Apple ID creation and iCloud configuration for seamless Apple ecosystem integration.",
      price: 8000,
      features: [
        "Apple ID account creation",
        "iCloud storage setup and optimization",
        "Two-factor authentication configuration",
        "Find My iPhone/Mac setup",
        "iCloud backup configuration",
        "Family sharing setup"
      ],
      appreciation: "We appreciate your trust in setting up your Apple ecosystem seamlessly!"
    },
    {
      icon: <MessageSquare className="h-8 w-8" />,
      image: itManagement,
      title: "IT Management Services",
      description: "Comprehensive IT management and coordination for businesses and organizations.",
      price: 20000,
      priceRange: "20,000 - 40,000",
      features: [
        "IT infrastructure planning and setup",
        "Technology vendor coordination",
        "IT budget planning and optimization",
        "Staff technology training",
        "IT policy development",
        "Regular system audits and reporting"
      ],
      appreciation: "Thank you for entrusting us with your complete IT management needs!"
    },
  ];

  const addToCart = (service: string, price: number) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.service === service);
      if (existingItem) {
        return prevCart.map((item) =>
          item.service === service
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { service, price, quantity: 1 }];
    });
    toast({
      title: "🎉 Welcome! Service Added",
      description: `Thank you for choosing "${service}"! We're excited to serve you. Your satisfaction is our priority at Mr. Programmer.`,
    });
  };

  const updateQuantity = (service: string, change: number) => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.service === service
          ? { ...item, quantity: Math.max(1, item.quantity + change) }
          : item
      )
    );
  };

  const removeFromCart = (service: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.service !== service));
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  return (
    <>
      <Helmet>
        <title>TechSupport Pro - Professional IT Services in Zanzibar | Microsoft, Cloud & Tech Solutions</title>
        <meta name="description" content="Professional IT services in Zanzibar, Tanzania. Microsoft 365, Azure, Teams, system maintenance, CCTV installation, network security, cloud storage, and comprehensive tech support." />
        <meta name="keywords" content="IT services Zanzibar, Microsoft 365 Zanzibar, Azure cloud Tanzania, tech support Zanzibar, CCTV installation, network security, computer repair, system maintenance, Microsoft Teams, SharePoint, Office 365" />
        <meta property="og:title" content="TechSupport Pro - IT Services in Zanzibar" />
        <meta property="og:description" content="Professional Microsoft services, cloud solutions, and comprehensive IT support in Zanzibar, Tanzania" />
        <meta property="og:type" content="website" />
        <link rel="canonical" href={window.location.href} />
      </Helmet>
      
      <div className="min-h-screen">
      {/* Floating Cart Button */}
      <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
        <SheetTrigger asChild>
          <Button
            size="lg"
            className="fixed bottom-6 right-6 z-50 shadow-lg h-14 w-14 rounded-full p-0"
          >
            <ShoppingCart className="h-6 w-6" />
            {cart.length > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center"
              >
                {cart.reduce((total, item) => total + item.quantity, 0)}
              </Badge>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Your Invoice</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-6">
            {cart.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Your cart is empty</p>
            ) : (
              <>
                <div className="space-y-4">
                  {cart.map((item, index) => (
                    <Card key={index}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h4 className="font-semibold">{item.service}</h4>
                            <p className="text-sm text-muted-foreground">
                              TZS {item.price.toLocaleString()}/-
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFromCart(item.service)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex items-center gap-3">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.service, -1)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="text-sm font-medium w-8 text-center">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.service, 1)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                          <div className="ml-auto font-semibold">
                            TZS {(item.price * item.quantity).toLocaleString()}/-
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <Card className="bg-primary/5">
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Total:</span>
                      <span>TZS {calculateTotal().toLocaleString()}/-</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-primary/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Payment Type</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <RadioGroup
                      value={paymentType}
                      onValueChange={(value: "mobile" | "cash") => setPaymentType(value)}
                      className="grid grid-cols-2 gap-4"
                    >
                      <div className="flex items-center space-x-2 border rounded-lg p-4 cursor-pointer hover:bg-accent transition-colors">
                        <RadioGroupItem value="mobile" id="mobile" />
                        <Label htmlFor="mobile" className="cursor-pointer flex items-center gap-2 flex-1">
                          <Phone className="h-5 w-5 text-primary" />
                          <div>
                            <div className="font-medium">Mobile Payment</div>
                            <div className="text-xs text-muted-foreground">Halopesa</div>
                          </div>
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2 border rounded-lg p-4 cursor-pointer hover:bg-accent transition-colors">
                        <RadioGroupItem value="cash" id="cash" />
                        <Label htmlFor="cash" className="cursor-pointer flex items-center gap-2 flex-1">
                          <Shield className="h-5 w-5 text-primary" />
                          <div>
                            <div className="font-medium">Cash</div>
                            <div className="text-xs text-muted-foreground">Pay on service</div>
                          </div>
                        </Label>
                      </div>
                    </RadioGroup>

                    {paymentType === "mobile" && (
                      <div className="pt-2">
                        <p className="font-semibold text-primary mb-2">Halopesa Payment Details</p>
                        <p className="text-sm text-muted-foreground">
                          Phone: <span className="font-mono font-semibold text-foreground">0615837180</span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Name: <span className="font-semibold text-foreground">Jamali Kikuji Sadiki</span>
                        </p>
                      </div>
                    )}

                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription className="text-xs">
                        {paymentType === "mobile" 
                          ? "After payment, please contact us via WhatsApp with your payment confirmation."
                          : "Payment will be collected when the service is provided at your location."}
                      </AlertDescription>
                    </Alert>
                    <Button
                      className="w-full"
                      size="lg"
                      onClick={() => {
                        const cartDetails = cart.map(item => 
                          `${item.service} (Qty: ${item.quantity}) - TZS ${(item.price * item.quantity).toLocaleString()}/-`
                        ).join('%0A');
                        const paymentMethod = paymentType === "mobile" ? "Mobile Payment (Halopesa)" : "Cash on Service";
                        const message = `Hello! I would like to order:%0A%0A${cartDetails}%0A%0ATotal: TZS ${calculateTotal().toLocaleString()}%0APayment Method: ${encodeURIComponent(paymentMethod)}`;
                        window.open(`https://wa.me/255682527180?text=${message}`, '_blank');
                      }}
                    >
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Contact via WhatsApp
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary via-secondary to-primary py-20 px-4 overflow-hidden">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url(${cpuBackground})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        ></div>
        
        <div className="container mx-auto max-w-6xl relative z-10">
          <div className="text-center text-primary-foreground mb-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-4 animate-fade-in">
              Mr.ProgrammerTZ
            </h1>
            <p className="text-xl md:text-2xl mb-2 opacity-95">Jamali Sadiki</p>
            <p className="text-lg md:text-xl opacity-90 max-w-3xl mx-auto">
              Professional IT & Tech Solutions in Zanzibar, Tanzania
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-primary-foreground/10 border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
              >
                Contact Us
              </Button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <Card className="bg-card/80 backdrop-blur-sm border-primary/20">
              <CardContent className="pt-6">
                <img src={systemMaintenance} alt="Tech maintenance services" className="w-full h-40 object-cover rounded-lg mb-4" />
                <h3 className="font-semibold text-lg text-center">Expert Solutions</h3>
              </CardContent>
            </Card>
            <Card className="bg-card/80 backdrop-blur-sm border-primary/20">
              <CardContent className="pt-6">
                <img src={remoteSupport} alt="24/7 support" className="w-full h-40 object-cover rounded-lg mb-4" />
                <h3 className="font-semibold text-lg text-center">Quality Support</h3>
              </CardContent>
            </Card>
            <Card className="bg-card/80 backdrop-blur-sm border-primary/20">
              <CardContent className="pt-6">
                <img src={itConsultation} alt="Professional IT services" className="w-full h-40 object-cover rounded-lg mb-4" />
                <h3 className="font-semibold text-lg text-center">Worldwide Service</h3>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Service Assurance Section */}
      <section className="py-16 px-4 bg-muted/50 border-y">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Our Service Guarantee</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Professional IT services you can trust, backed by our commitment to excellence
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                  <Shield className="h-8 w-8" />
                </div>
                <h3 className="font-semibold mb-2">Quality Assurance</h3>
                <p className="text-sm text-muted-foreground">
                  Every service is performed by certified professionals with rigorous quality checks
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                  <Heart className="h-8 w-8" />
                </div>
                <h3 className="font-semibold mb-2">Customer Satisfaction</h3>
                <p className="text-sm text-muted-foreground">
                  We don't rest until you're 100% satisfied with our service delivery
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                  <AlertCircle className="h-8 w-8" />
                </div>
                <h3 className="font-semibold mb-2">Warranty Support</h3>
                <p className="text-sm text-muted-foreground">
                  All services come with warranty support and free follow-up assistance
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                  <Globe className="h-8 w-8" />
                </div>
                <h3 className="font-semibold mb-2">Available Worldwide</h3>
                <p className="text-sm text-muted-foreground">
                  Remote support available globally with local service in Zanzibar, Tanzania
                </p>
              </CardContent>
            </Card>
          </div>
          
          <div className="mt-12 bg-primary/5 rounded-lg p-6 border border-primary/20">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary flex-shrink-0">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Our Service Commitment</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  We guarantee professional service delivery with proper documentation, transparent pricing, 
                  and post-service support. All installations and configurations are tested thoroughly before 
                  handover. For security services like CCTV and network security, we provide comprehensive 
                  training and documentation to ensure you can fully utilize the systems. Our team remains 
                  available for any questions or concerns even after service completion.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Services Section */}
      {dbServices.length > 0 && (
        <section id="services" className="py-20 px-4 bg-muted/30">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4">Our Services</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Browse our complete catalog of professional IT services
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {dbServices.map((service) => (
                <Card key={service.id} className="hover:shadow-lg transition-shadow overflow-hidden flex flex-col group">
                  <Link to={`/services/${service.id}`} className="block">
                    {service.image_url && (
                      <div className="relative h-40 overflow-hidden">
                        <img 
                          src={service.image_url} 
                          alt={service.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <CardHeader className="pb-2">
                      <Badge variant="outline" className="w-fit mb-2 text-xs">{service.category}</Badge>
                      <CardTitle className="text-lg group-hover:text-primary transition-colors">{service.name}</CardTitle>
                    </CardHeader>
                  </Link>
                  <CardContent className="pt-0 flex-1 flex flex-col">
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{service.description}</p>
                    <p className="text-xl font-bold text-primary mb-4">TZS {service.price.toLocaleString()}/-</p>
                    <div className="flex gap-2 mt-auto">
                      <Button
                        onClick={() => addToCart(service.name, Number(service.price))}
                        className="flex-1"
                        size="sm"
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Add to Cart
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="shrink-0"
                        onClick={() => {
                          const serviceData = {
                            id: service.id,
                            name: service.name,
                            description: service.description,
                            category: service.category,
                            price: Number(service.price),
                            image_url: service.image_url
                          };
                          if (isInWishlist(service.id)) {
                            removeFromWishlist(service.id);
                          } else {
                            addToWishlist(serviceData);
                          }
                        }}
                      >
                        <Heart className={`h-4 w-4 ${isInWishlist(service.id) ? 'fill-current text-primary' : ''}`} />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <div className="text-center mt-10">
              <Link to="/services">
                <Button size="lg" className="gap-2">
                  View All Services
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Featured Microsoft Services Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <div className="inline-block bg-primary/10 p-3 rounded-full mb-4">
              <svg className="h-10 w-10 text-primary" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zm12.6 0H12.6V0H24v11.4z"/>
              </svg>
            </div>
            <h2 className="text-4xl font-bold mb-4">Microsoft Services</h2>
            <p className="text-center text-muted-foreground mb-8 max-w-2xl mx-auto">
              Enterprise-grade Microsoft solutions including Microsoft 365, Azure, Teams, SharePoint, and more
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <Card className="hover:shadow-lg transition-shadow border-2 hover:border-primary/50">
              <CardHeader>
                <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-3">
                  <svg className="h-6 w-6 text-primary" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.4 24H0V12.6h11.4V24zM24 24H12.6V12.6H24V24zM11.4 11.4H0V0h11.4v11.4zm12.6 0H12.6V0H24v11.4z"/>
                  </svg>
                </div>
                <CardTitle className="text-lg">Microsoft 365</CardTitle>
                <CardDescription>Complete setup & administration</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">Full Microsoft 365 deployment with user management and security</p>
                <p className="text-2xl font-bold text-primary">TZS 45,000/-</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow border-2 hover:border-primary/50">
              <CardHeader>
                <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-3">
                  <svg className="h-6 w-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                  </svg>
                </div>
                <CardTitle className="text-lg">Azure Cloud</CardTitle>
                <CardDescription>Cloud infrastructure & deployment</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">Enterprise Azure setup with VMs, storage, and application hosting</p>
                <p className="text-2xl font-bold text-primary">TZS 75,000/-</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow border-2 hover:border-primary/50">
              <CardHeader>
                <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-3">
                  <svg className="h-6 w-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <CardTitle className="text-lg">Microsoft Teams</CardTitle>
                <CardDescription>Collaboration platform setup</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">Teams deployment with channels, meetings, and integrations</p>
                <p className="text-2xl font-bold text-primary">TZS 35,000/-</p>
              </CardContent>
            </Card>
          </div>

          <div className="text-center">
            <Link to="/services/microsoft">
              <Button size="lg" className="gap-2">
                View All Microsoft Services
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Appreciation Section */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl font-bold text-center mb-4">Client Appreciation</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            See what our valued clients say about our services
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {[
              { 
                name: "Ahmed M.", 
                service: "System Maintenance",
                text: "Excellent service! My system is running perfectly after maintenance. Very professional and thorough work.", 
                rating: 5 
              },
              { 
                name: "Fatima K.", 
                service: "IT Consultation",
                text: "Professional and reliable. Highly recommend for any IT needs. They helped us choose the right technology for our business.", 
                rating: 5 
              },
              { 
                name: "Hassan S.", 
                service: "Remote Support",
                text: "Fast remote support saved my business. Thank you! Available 24/7 and resolved my issue within minutes.", 
                rating: 5 
              },
              { 
                name: "Amina R.", 
                service: "CCTV Installation",
                text: "The CCTV installation was flawless! I can now monitor my shop from anywhere using my phone. Professional setup and excellent quality cameras.", 
                rating: 5 
              },
              { 
                name: "Juma K.", 
                service: "Network Security",
                text: "Our business network is now secure and protected. The team explained everything clearly and set up comprehensive security measures. Peace of mind!", 
                rating: 5 
              },
              { 
                name: "Salma H.", 
                service: "Email Setup",
                text: "They set up my professional email account perfectly! Now I can access my emails on all my devices. Quick and efficient service.", 
                rating: 5 
              },
              { 
                name: "Mohamed A.", 
                service: "Apple ID Setup",
                text: "Finally got my Apple ID and iCloud working properly! They synced all my devices and explained how to use all the features. Excellent support!", 
                rating: 5 
              },
              { 
                name: "Zainab M.", 
                service: "Windows Installation",
                text: "My laptop runs like new after the Windows installation! Clean setup with all the necessary software. Very satisfied with the service.", 
                rating: 5 
              },
              { 
                name: "Omar S.", 
                service: "IT Management",
                text: "Outstanding IT management service! They handle all our technology needs and keep everything running smoothly. Great value for our company.", 
                rating: 5 
              },
              { 
                name: "Mwajuma T.", 
                service: "Application Installation",
                text: "All my software was installed correctly and works perfectly. They even took time to show me how to use everything. Very patient and helpful!", 
                rating: 5 
              },
              { 
                name: "Ali R.", 
                service: "CCTV Installation",
                text: "Best investment for my home security! The cameras are crystal clear even at night. Professional installation and great customer service.", 
                rating: 5 
              },
              { 
                name: "Halima K.", 
                service: "Remote Support",
                text: "I was stuck with a computer problem late at night, and they helped me remotely immediately! Problem solved in minutes. Truly 24/7 support!", 
                rating: 5 
              },
            ].map((testimonial, index) => (
              <Card key={index} className="bg-card hover:shadow-lg transition-all duration-300 animate-fade-in border-border">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-5 w-5 fill-primary text-primary" />
                      ))}
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {testimonial.service}
                    </Badge>
                  </div>
                  <Quote className="h-8 w-8 text-primary/20 mb-2" />
                  <p className="text-muted-foreground mb-4 italic leading-relaxed">
                    {testimonial.text}
                  </p>
                  <div className="flex items-center gap-2 pt-4 border-t">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                      {testimonial.name.charAt(0)}
                    </div>
                    <p className="font-semibold">{testimonial.name}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Additional Appreciation Message */}
          <div className="max-w-3xl mx-auto mb-12">
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6 text-center">
                <Heart className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-2xl font-bold mb-3">Thank You to All Our Valued Clients!</h3>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Your trust and support mean everything to us. Every positive review, recommendation, 
                  and continued partnership motivates us to deliver excellence in every service we provide. 
                  From Zanzibar to clients worldwide, we are honored to be your trusted IT partner.
                </p>
                <div className="flex flex-wrap justify-center gap-4 mt-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-primary">500+</p>
                    <p className="text-sm text-muted-foreground">Happy Clients</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-primary">1000+</p>
                    <p className="text-sm text-muted-foreground">Services Delivered</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-primary">5.0</p>
                    <p className="text-sm text-muted-foreground">Average Rating</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Suggestion Box */}
          <div className="max-w-2xl mx-auto">
            <Card className="border-primary/20 shadow-lg">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                  <Heart className="h-8 w-8" />
                </div>
                <CardTitle className="text-2xl">Share Your Experience</CardTitle>
                <CardDescription>
                  We'd love to hear your feedback! Your suggestions help us improve our services.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSuggestionSubmit} className="space-y-4">
                  <div>
                    <Input
                      placeholder="Your Name *"
                      value={suggestionData.name}
                      onChange={(e) => {
                        setSuggestionData({ ...suggestionData, name: e.target.value });
                        if (suggestionErrors.name) {
                          setSuggestionErrors({ ...suggestionErrors, name: "" });
                        }
                      }}
                      className={suggestionErrors.name ? "border-destructive" : ""}
                      disabled={isSubmittingSuggestion}
                    />
                    {suggestionErrors.name && (
                      <p className="text-sm text-destructive mt-1">{suggestionErrors.name}</p>
                    )}
                  </div>
                  <div>
                    <Input
                      type="email"
                      placeholder="Email Address (optional)"
                      value={suggestionData.email}
                      onChange={(e) => {
                        setSuggestionData({ ...suggestionData, email: e.target.value });
                        if (suggestionErrors.email) {
                          setSuggestionErrors({ ...suggestionErrors, email: "" });
                        }
                      }}
                      className={suggestionErrors.email ? "border-destructive" : ""}
                      disabled={isSubmittingSuggestion}
                    />
                    {suggestionErrors.email && (
                      <p className="text-sm text-destructive mt-1">{suggestionErrors.email}</p>
                    )}
                  </div>
                  <div>
                    <Textarea
                      placeholder="Share your appreciation, feedback, or suggestions... *"
                      value={suggestionData.message}
                      onChange={(e) => {
                        setSuggestionData({ ...suggestionData, message: e.target.value });
                        if (suggestionErrors.message) {
                          setSuggestionErrors({ ...suggestionErrors, message: "" });
                        }
                      }}
                      rows={5}
                      className={suggestionErrors.message ? "border-destructive" : ""}
                      disabled={isSubmittingSuggestion}
                    />
                    {suggestionErrors.message && (
                      <p className="text-sm text-destructive mt-1">{suggestionErrors.message}</p>
                    )}
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full" 
                    size="lg"
                    disabled={isSubmittingSuggestion}
                  >
                    {isSubmittingSuggestion ? "Submitting..." : "Submit Feedback"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Client Testimonials Section */}
      {testimonials.length > 0 && (
        <section className="py-20 px-4 bg-muted/30">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">What Our Clients Say</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Read what our satisfied clients have shared about their experience with our services
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((testimonial) => (
                <Card key={testimonial.id} className="relative">
                  <CardContent className="pt-6">
                    <Quote className="h-8 w-8 text-primary/20 mb-4" />
                    <p className="text-sm mb-4 line-clamp-4">{testimonial.message}</p>
                    <div className="flex items-center gap-2">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-primary font-semibold">
                          {testimonial.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{testimonial.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(testimonial.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact & Request Service Section */}
      <section id="contact" className="py-20 px-4 bg-background">
        <div className="container mx-auto max-w-6xl">
          {/* Quick Contact Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button
              size="lg"
              variant="default"
              className="gap-2"
              onClick={() => window.location.href = 'tel:+255615838780'}
            >
              <Phone className="h-5 w-5" />
              Call Now
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="gap-2"
              onClick={() => window.open('https://wa.me/255682527180', '_blank')}
            >
              <MessageSquare className="h-5 w-5" />
              WhatsApp Us
            </Button>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div>
              <h2 className="text-4xl font-bold mb-6">Get In Touch</h2>
              <p className="text-muted-foreground mb-8">
                Located in Unguja, Zanzibar, Tanzania. Available for remote support worldwide.
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary flex-shrink-0">
                    <Phone className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Phone & Messaging</h3>
                    <p className="text-sm text-muted-foreground">
                      <a href="https://wa.me/255682527180" className="hover:text-primary transition-colors block">
                        +255 682 527 180 (WhatsApp, Telegram)
                      </a>
                      <a href="tel:+255615838780" className="hover:text-primary transition-colors block">
                        +255 615 838 780 (Calls & SMS)
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary flex-shrink-0">
                    <Mail className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Email</h3>
                    <a href="mailto:jamalik.sadiki999@gmail.com" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                      jamalik.sadiki999@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary flex-shrink-0">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Location</h3>
                    <p className="text-sm text-muted-foreground">
                      Unguja, Zanzibar<br />
                      Tanzania
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-4">Follow Us</h3>
                  <div className="flex flex-wrap gap-3">
                    <Button variant="outline" size="sm" asChild>
                      <a href="https://x.com/mr_programmerTZ" target="_blank" rel="noopener noreferrer">
                        X (Twitter)
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <a href="https://threads.net/@mr_programmerTZ" target="_blank" rel="noopener noreferrer">
                        Threads
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <a href="https://facebook.com/sadick.jamali" target="_blank" rel="noopener noreferrer">
                        Facebook
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <a href="https://instagram.com/sadick.jamali" target="_blank" rel="noopener noreferrer">
                        Instagram
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <a href="https://tiktok.com/@mr.programmertz" target="_blank" rel="noopener noreferrer">
                        TikTok
                      </a>
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Request Service Form */}
            <Card>
              <CardHeader>
                <CardTitle>Request Service</CardTitle>
                <CardDescription>
                  Fill out the form below and we'll get back to you shortly
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Alert className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    <strong>Privacy Notice:</strong> We collect basic information (name, email, phone) to respond to your service request. Your data is handled securely and never shared with third parties.
                  </AlertDescription>
                </Alert>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Input
                      placeholder="Your Name"
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (validationErrors.name) {
                          setValidationErrors({ ...validationErrors, name: "" });
                        }
                      }}
                      className={validationErrors.name ? "border-destructive" : ""}
                    />
                    {validationErrors.name && (
                      <p className="text-sm text-destructive mt-1">{validationErrors.name}</p>
                    )}
                  </div>
                  <div>
                    <Input
                      type="email"
                      placeholder="Email Address"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (validationErrors.email) {
                          setValidationErrors({ ...validationErrors, email: "" });
                        }
                      }}
                      className={validationErrors.email ? "border-destructive" : ""}
                    />
                    {validationErrors.email && (
                      <p className="text-sm text-destructive mt-1">{validationErrors.email}</p>
                    )}
                  </div>
                  <div>
                    <Input
                      type="tel"
                      placeholder="Phone Number"
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        if (validationErrors.phone) {
                          setValidationErrors({ ...validationErrors, phone: "" });
                        }
                      }}
                      className={validationErrors.phone ? "border-destructive" : ""}
                    />
                    {validationErrors.phone && (
                      <p className="text-sm text-destructive mt-1">{validationErrors.phone}</p>
                    )}
                  </div>
                  <div>
                    <Select
                      value={formData.service}
                      onValueChange={(value) => {
                        setFormData({ ...formData, service: value });
                        if (validationErrors.service) {
                          setValidationErrors({ ...validationErrors, service: "" });
                        }
                      }}
                    >
                      <SelectTrigger className={validationErrors.service ? "border-destructive" : ""}>
                        <SelectValue placeholder="Select Service Type *" />
                      </SelectTrigger>
                      <SelectContent className="bg-background z-50">
                        <SelectItem value="System Maintenance">System Maintenance</SelectItem>
                        <SelectItem value="Windows Installation">Windows Installation</SelectItem>
                        <SelectItem value="Application Installation">Application Installation</SelectItem>
                        <SelectItem value="Application Patching">Application Patching</SelectItem>
                        <SelectItem value="Remote Support">Remote Support</SelectItem>
                        <SelectItem value="IT Consultation">IT Consultation</SelectItem>
                      </SelectContent>
                    </Select>
                    {validationErrors.service && (
                      <p className="text-sm text-destructive mt-1">{validationErrors.service}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-sm font-medium mb-3 block">Service Delivery Type *</Label>
                    <RadioGroup
                      value={formData.deliveryType}
                      onValueChange={(value) => {
                        setFormData({ ...formData, deliveryType: value });
                        if (validationErrors.deliveryType) {
                          setValidationErrors({ ...validationErrors, deliveryType: "" });
                        }
                      }}
                      className={`grid grid-cols-2 gap-4 ${validationErrors.deliveryType ? "border border-destructive rounded-lg p-3" : ""}`}
                    >
                      <div className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-accent transition-colors">
                        <RadioGroupItem value="onsite" id="onsite" />
                        <Label htmlFor="onsite" className="cursor-pointer flex items-center gap-2 flex-1">
                          <MapPinned className="h-4 w-4 text-primary" />
                          <div>
                            <div className="font-medium">On-Site</div>
                            <div className="text-xs text-muted-foreground">Visit your location</div>
                          </div>
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2 border rounded-lg p-3 cursor-pointer hover:bg-accent transition-colors">
                        <RadioGroupItem value="remote" id="remote" />
                        <Label htmlFor="remote" className="cursor-pointer flex items-center gap-2 flex-1">
                          <Video className="h-4 w-4 text-primary" />
                          <div>
                            <div className="font-medium">Remote</div>
                            <div className="text-xs text-muted-foreground">Virtual support</div>
                          </div>
                        </Label>
                      </div>
                    </RadioGroup>
                    {validationErrors.deliveryType && (
                      <p className="text-sm text-destructive mt-1">{validationErrors.deliveryType}</p>
                    )}
                  </div>
                  <div>
                    <Textarea
                      placeholder="Describe your requirements or suggestions..."
                      value={formData.message}
                      onChange={(e) => {
                        setFormData({ ...formData, message: e.target.value });
                        if (validationErrors.message) {
                          setValidationErrors({ ...validationErrors, message: "" });
                        }
                      }}
                      rows={4}
                      className={validationErrors.message ? "border-destructive" : ""}
                    />
                    {validationErrors.message && (
                      <p className="text-sm text-destructive mt-1">{validationErrors.message}</p>
                    )}
                  </div>
                  <Button type="submit" className="w-full" size="lg">
                    Send Request via WhatsApp
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Promotional Section */}
      <PromoCard />

      {/* Footer */}
      <Footer />
    </div>
    </>
  );
};

export default Index;
