import { useToast } from "@/lib/source-toast";
import easypaisaLogoAsset from '@/features/midasbuy/assets/easypaisa-official-logo.png.asset.json';
import jazzcashLogoAsset from '@/features/midasbuy/assets/jazzcash-new-logo.png.asset.json';

const jazzcashLogoUrl = import.meta.env.DEV
  ? `https://www.midasbuy.com.pk${jazzcashLogoAsset.url}`
  : jazzcashLogoAsset.url;

const easypaisaLogoUrl = import.meta.env.DEV
  ? `https://www.midasbuy.com.pk${easypaisaLogoAsset.url}`
  : easypaisaLogoAsset.url;

const PaymentMethods = () => {
  const { toast } = useToast();
  
  const handleMaintenanceClick = (e: React.MouseEvent) => {
    e.preventDefault();
    toast({
      title: "🔧 Under Maintenance", 
      description: "Payment methods are temporarily unavailable. We're working to bring them back soon!",
      variant: "destructive",
    });
  };

  // Using exact same images from PaymentMethodsCarousel that exist in public/lovable-uploads
  const paymentMethods = [
    { src: "/__l5e/assets-v1/d88a7cd8-9c22-4de9-b270-d3d70f939321/472b4a57-816e-438a-9263-5def84a255d4.png", alt: "WeChat Pay" },
    { src: "/__l5e/assets-v1/591c20c2-2043-4a8d-809e-de9192267a15/49c6d1b3-3f65-4564-abb7-4508f09f1be4.png", alt: "Paysafecard" },
    { src: "/__l5e/assets-v1/37ebca60-4bf2-47e4-af02-9a543a5e2219/d144375d-1696-41a3-8db3-0060edf9bc1b.png", alt: "QBucks" },
    { src: "/__l5e/assets-v1/221b4095-8946-49f7-ba3f-bf55f9a90210/34a2899d-6b6b-4a53-b345-8ed077fa89c9.png", alt: "Dollar General" },
    { src: "/__l5e/assets-v1/85dccb8b-9906-419d-a3e2-f6dec1a1f044/0d361fa6-0d2b-42d0-a2fb-1b292c4a9f68.png", alt: "PayPal" },
    { src: "/__l5e/assets-v1/59aacd49-2131-4d4b-9d48-f8a206f78369/17e669b9-358d-4d7d-afaa-06e54f7a7d21.png", alt: "Google Pay" },
    { src: "/__l5e/assets-v1/01bec437-5346-442e-8ded-693f7f627283/3a833ba0-ffe1-4464-b71c-3078d1ad11a3.png", alt: "Apple Pay" },
    { src: "/__l5e/assets-v1/00a5d9a3-e683-4df4-9b79-a0d2592bdc09/239b1416-8be4-4867-a17f-1021d7fa9634.png", alt: "CVS" },
    { src: "/__l5e/assets-v1/9dd79c02-ad49-4de3-93aa-0baf9119883d/a267526b-908a-4ca3-b4a2-5a2e84d6028d.png", alt: "Razer Gold" },
    { src: "/__l5e/assets-v1/54b9db4e-014f-4944-bd1b-efb235e3eca5/a3bcbe77-a5ec-47d8-869b-12fd83375b7a.png", alt: "Free Fire Diamonds" },
    { src: easypaisaLogoUrl, alt: "Easypaisa" },
    { src: jazzcashLogoUrl, alt: "JazzCash" },
    { src: "/__l5e/assets-v1/5796f950-232e-4fb3-9628-b3e2a5e56f39/a67bd7cd-6266-45f5-920d-5c4e2e13b41b.png", alt: "Razer Gold" },
    { src: "/__l5e/assets-v1/4b2b18e2-98e5-4a59-b5b3-12f0181a3817/2fec7e58-ac70-42fe-a8b8-8ad1a9d94ef0.png", alt: "Credit Card" },
  ];

  return (
    <div className="payment-methods-container">
      <div className="payment-methods-heading">Payment Methods</div>
      <div className="payment-methods-logos">
        {paymentMethods.map((method, index) => (
          <div key={index} className="payment-method-logo cursor-pointer" onClick={handleMaintenanceClick}>
            <img 
              src={method.src} 
              alt={method.alt} 
              width="36" 
              height="24" 
              loading="lazy" 
              decoding="async"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default PaymentMethods;