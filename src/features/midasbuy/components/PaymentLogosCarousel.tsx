
import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useResponsive } from '@/features/midasbuy/hooks/use-mobile';
import { useToast } from "@/lib/source-toast";
import './PaymentLogosCarousel.css';
import easypaisaLogoAsset from '@/features/midasbuy/assets/easypaisa-official-logo.png.asset.json';
import jazzcashLogoAsset from '@/features/midasbuy/assets/jazzcash-new-logo.png.asset.json';

const jazzcashLogoUrl = import.meta.env.DEV
  ? `https://www.midasbuy.com.pk${jazzcashLogoAsset.url}`
  : jazzcashLogoAsset.url;

const easypaisaLogoUrl = import.meta.env.DEV
  ? `https://www.midasbuy.com.pk${easypaisaLogoAsset.url}`
  : easypaisaLogoAsset.url;

const PaymentLogosCarousel = () => {
  const { isMobile, isTablet } = useResponsive();
  const containerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  const handleMaintenanceClick = (e: React.MouseEvent) => {
    e.preventDefault();
    toast({
      title: "🔧 Under Maintenance",
      description: "Payment methods are temporarily unavailable. We're working to bring them back soon!",
      variant: "destructive",
    });
  };
  
  // Payment method logos with their respective links
  const paymentLogos = [
    { 
      src: "/__l5e/assets-v1/a5f57228-76e6-4515-9773-d05e3a1697d4/7a0d6345-29e5-4523-a58b-99c479881319.png", 
      alt: "WeChat Pay",
      link: "https://pay.weixin.qq.com/" 
    },
    { 
      src: "/__l5e/assets-v1/39b8943b-2bba-410f-96b5-48612e0317cd/f4e1454b-ee95-4ccd-8373-ee2abbc125e0.png", 
      alt: "Paysafecard",
      link: "https://www.paysafecard.com/" 
    },
    { 
      src: "/__l5e/assets-v1/c2a80975-4b2a-4cc5-bc7f-7352f786312a/c0720f31-5b4a-4103-8e72-034b6e40e193.png", 
      alt: "QBucks",
      link: "https://qbucks.com/" 
    },
    { 
      src: "/__l5e/assets-v1/98354374-72ed-47b4-b371-fe73a60951f0/6c1448cd-5a0c-4758-97f1-8bc182285369.png", 
      alt: "Dollar General",
      link: "https://www.dollargeneral.com/" 
    },
    { 
      src: "/__l5e/assets-v1/2d6eaec3-216f-489d-9a4a-04bb1d396839/03fdf9b3-8539-407f-a49b-6373f6697e9d.png", 
      alt: "PayPal",
      link: "https://www.paypal.com/" 
    },
    { 
      src: "/__l5e/assets-v1/086626c1-cbcc-4460-8255-600b90f436c6/f537874b-483d-4d48-b6f4-11e32ac37364.png", 
      alt: "Razer Gold",
      link: "https://gold.razer.com/" 
    },
    { 
      src: "/__l5e/assets-v1/0ab45a63-c9c5-4b10-a717-da9454f03fd2/3730deb3-05f5-4bbe-9efa-195af7f29836.png", 
      alt: "PayPal",
      link: "https://www.paypal.com/" 
    },
    { 
      src: "/__l5e/assets-v1/d2f0409f-4a50-4073-97a9-cefdaf64f596/f3eef038-8d82-4ddc-8728-78c42891e7eb.png", 
      alt: "Credit Card",
      link: "https://www.visa.com/" 
    },
    { 
      src: "/__l5e/assets-v1/a43b84a8-13f5-4851-845e-28df6215d0b1/c79df0c5-b617-4df7-9a31-a4c7bff7adf1.png", 
      alt: "Google Pay",
      link: "https://pay.google.com/" 
    },
    { 
      src: "/__l5e/assets-v1/e5754184-a9ac-404b-9669-00cf73d31c12/92b9671d-9796-4e4c-b93e-accba3fb373b.png", 
      alt: "Apple Pay",
      link: "https://www.apple.com/apple-pay/" 
    },
    { 
      src: "/__l5e/assets-v1/9b209473-f1ec-492d-bc2e-c8553989d2ec/7ced4eaa-5e21-4b51-9998-13cc4910f35a.png", 
      alt: "CVS",
      link: "https://www.cvs.com/" 
    },
    { 
      src: "/__l5e/assets-v1/fb24c333-c50e-47a4-accf-7ba0dc167c44/0c0b49b5-dfc9-4276-a464-a5857a2dcffc.png", 
      alt: "Razer Gold",
      link: "https://gold.razer.com/" 
    },
    { 
      src: easypaisaLogoUrl,
      alt: "Easypaisa",
      link: "https://easypaisa.com.pk/" 
    },
    { 
      src: jazzcashLogoUrl, 
      alt: "JazzCash",
      link: "https://jazzcash.com.pk/" 
    },
    { 
      src: "/__l5e/assets-v1/5796f950-232e-4fb3-9628-b3e2a5e56f39/a67bd7cd-6266-45f5-920d-5c4e2e13b41b.png", 
      alt: "Razer Gold",
      link: "https://gold.razer.com/" 
    },
    { 
      src: "/__l5e/assets-v1/d56598a2-3071-46f4-9925-f93052165355/e89edd04-71d6-4364-8290-d09516c21bcd.png", 
      alt: "Telenor",
      link: "https://www.telenor.pk/" 
    },
    { 
      src: "/__l5e/assets-v1/4b2b18e2-98e5-4a59-b5b3-12f0181a3817/2fec7e58-ac70-42fe-a8b8-8ad1a9d94ef0.png", 
      alt: "Credit Card",
      link: "https://www.visa.com/" 
    }
  ];
  
  // Get the appropriate logo size based on the viewport
  const getLogoSize = () => {
    if (isMobile) return 44;
    if (isTablet) return 50;
    return 54;
  };
  
  // Double the array for infinite loop effect
  const duplicatedLogos = [...paymentLogos, ...paymentLogos];
  
  // Animation settings
  const carouselVariants = {
    animate: {
      x: [0, -100 * paymentLogos.length],
      transition: {
        x: {
          repeat: Infinity,
          repeatType: "loop" as const,
          duration: 30,
          ease: "linear" as const,
        },
      },
    },
  };

  return (
    <div className="mt-6 overflow-hidden optimize-layout" ref={containerRef}>
      <div className="payment-logos-container">
        <motion.div 
          className="flex payment-logos-scroll optimize-animation" 
          variants={carouselVariants}
          animate="animate"
        >
          {duplicatedLogos.map((logo, index) => (
            <div 
              key={`${logo.alt}-${index}`} 
              onClick={handleMaintenanceClick}
              className="payment-logo cursor-pointer"
            >
              <img 
                src={logo.src}
                alt={logo.alt}
                width="36"
                height="24"
                style={{ 
                  height: `${getLogoSize()}px`,
                  objectFit: 'contain'
                }}
                loading="lazy"
                decoding="async"
                className="bg-white/10 backdrop-blur-sm rounded-md p-1.5"
              />
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default PaymentLogosCarousel;
