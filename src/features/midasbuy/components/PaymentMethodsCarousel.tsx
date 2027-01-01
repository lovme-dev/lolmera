
import React, { useEffect, useState } from 'react';
import { useLocation } from '@/lib/source-navigation';
import { useToast } from "@/lib/source-toast";
import './SocialMediaIcons.css';
import easypaisaLogoAsset from '@/features/midasbuy/assets/easypaisa-official-logo.png.asset.json';
import jazzcashLogoAsset from '@/features/midasbuy/assets/jazzcash-new-logo.png.asset.json';

const jazzcashLogoUrl = import.meta.env.DEV
  ? `https://www.midasbuy.com.pk${jazzcashLogoAsset.url}`
  : jazzcashLogoAsset.url;

const easypaisaLogoUrl = import.meta.env.DEV
  ? `https://www.midasbuy.com.pk${easypaisaLogoAsset.url}`
  : easypaisaLogoAsset.url;

const PaymentMethodsCarousel = () => {
  const [imagesLoaded, setImagesLoaded] = useState(0);
  const [renderComplete, setRenderComplete] = useState(false);
  const { toast } = useToast();
  const location = useLocation();
  
  // Check if current URL is Pakistani
  const isPakistanUrl = location.pathname.toLowerCase().includes('/pk');
  
  const handleMaintenanceClick = (e: React.MouseEvent) => {
    e.preventDefault();
    toast({
      title: "🔧 Under Maintenance",
      description: "Payment methods are temporarily unavailable. We're working to bring them back soon!",
      variant: "destructive",
    });
  };
  
  // Pakistan specific payment methods (8 icons)
  const pkPaymentMethods = [
    { src: "/__l5e/assets-v1/d1b781f5-6a0a-48bb-a765-d94b2cc09765/pk-ufone.png", alt: "Ufone", link: "#", needsBg: true },
    { src: "/__l5e/assets-v1/fcbf9e9f-f74c-49f3-80d8-f3326d5ed5fa/pk-zong.png", alt: "Zong", link: "#", needsBg: true },
    { src: "/__l5e/assets-v1/8ac440a1-8d1c-4f26-8c28-4a3d02ca267f/pk-jazz.png", alt: "Jazz", link: "#", needsBg: true },
    { src: "/__l5e/assets-v1/92b65094-2052-48f8-a949-6f2d6bc7d044/pk-creditcards.png", alt: "Credit Cards", link: "#", needsBg: true },
    { src: "/__l5e/assets-v1/f253eca0-25ec-464f-92cb-de06c574ba91/pk-telenor.jpeg", alt: "Telenor", link: "#", needsBg: true },
    { src: easypaisaLogoUrl, alt: "Easypaisa", link: "#", needsBg: true },
    { src: "/__l5e/assets-v1/3e677598-8c6a-4a21-b5a3-aa76116e0300/pk-razergold.jpeg", alt: "Razer Gold", link: "#", needsBg: false },
    { src: jazzcashLogoUrl, alt: "JazzCash", link: "#", needsBg: true },
  ];
  
  // Default payment methods for other regions (10 icons)
  const defaultPaymentMethods = [
    { src: "/__l5e/assets-v1/fc28a250-b1b0-43fb-82a3-d1d38ad7ca92/global-stc.png", alt: "STC", link: "#", needsBg: true },
    { src: "/__l5e/assets-v1/1ea79a04-925b-476d-8780-8a8ab53f5468/global-applepay.png", alt: "Apple Pay", link: "#", needsBg: false },
    { src: "/__l5e/assets-v1/26525220-ad3e-4423-8b3a-ba14de1d834e/global-unipin.png", alt: "UniPin", link: "#", needsBg: true },
    { src: "/__l5e/assets-v1/b6755386-abdb-40f7-a5b0-a1dfcce3dada/global-jawal.png", alt: "Jawal", link: "#", needsBg: true },
    { src: "/__l5e/assets-v1/69fce4fe-8a66-4b95-bacf-efdec98fbfbb/global-mobily.png", alt: "Mobily", link: "#", needsBg: true },
    { src: "/__l5e/assets-v1/9d84982a-4aca-4369-8d07-b0796794996c/global-asiacell.png", alt: "Asiacell", link: "#", needsBg: false },
    { src: "/__l5e/assets-v1/59b1d474-104e-4b14-8621-eaeab7cbd754/global-humo.jpeg", alt: "HUMO", link: "#", needsBg: false },
    { src: "/__l5e/assets-v1/6b8db9a7-5b9a-4282-b0a0-381f498c5b01/global-maxis.jpeg", alt: "Maxis", link: "#", needsBg: true },
    { src: "/__l5e/assets-v1/463125b7-9697-4d29-93ed-2821c0d6601c/global-creditcards.png", alt: "Credit Cards", link: "#", needsBg: true },
    { src: "/__l5e/assets-v1/6c92f4c8-6c0e-4ce2-bf9b-c8368f052074/global-razergold.jpeg", alt: "Razer Gold", link: "#", needsBg: false },
  ];
  
  // Select payment methods based on URL
  const paymentMethods = isPakistanUrl ? pkPaymentMethods : defaultPaymentMethods;

  // Duplicate the array for seamless looping
  const duplicatedMethods = [...paymentMethods, ...paymentMethods];

  useEffect(() => {
    if (paymentMethods.length === 0) {
      setRenderComplete(true);
      return;
    }
    
    // Preload all payment method images in parallel
    const preloadPromises = paymentMethods.map(method => {
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.src = method.src;
        img.loading = "eager";
        img.onload = () => {
          setImagesLoaded(prev => prev + 1);
          resolve();
        };
        img.onerror = () => resolve();
      });
    });
    
    // Mark component as ready to render when all images are loaded
    Promise.all(preloadPromises).then(() => {
      setRenderComplete(true);
    });
  }, [paymentMethods.length]);

  // Don't render if no payment methods for this region
  if (paymentMethods.length === 0) {
    return null;
  }

  return (
    <div className="mt-10" dir="ltr">
      <h3 className="hidden md:block text-white font-bold mb-4 text-center">Payment Methods</h3>
      <h3 className="md:hidden text-white text-sm font-medium mb-3 text-left">
        Midasbuy Supports Payment Channels
      </h3>
      <div className={`payment-methods-container optimize-layout transition-opacity duration-300 ${renderComplete ? 'opacity-100' : 'opacity-0'}`}>
        <div className="payment-methods-scroll optimize-animation">
          {duplicatedMethods.map((method, index) => (
            <div
              key={`${method.alt}-${index}`}
              onClick={handleMaintenanceClick}
              className="payment-method-logo cursor-pointer"
            >
              <img 
                src={method.src}
                alt={method.alt} 
                className={`h-full w-auto object-contain ${method.needsBg ? 'needs-bg' : ''}`}
                width="40"
                height="28"
                style={{ display: 'block', maxWidth: '100%', maxHeight: '100%' }}
                loading="eager"
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodsCarousel;
