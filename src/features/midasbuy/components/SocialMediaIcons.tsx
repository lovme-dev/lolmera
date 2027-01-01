
import { motion } from "framer-motion";
import "./SocialMediaIcons.css";
import { Link } from "@/lib/source-navigation";

const SocialMediaIcons = () => {
  const socialIcons = [
    { name: "Reddit", src: "/__l5e/assets-v1/8b8ffd08-2daa-466d-8267-4cde7dc2ba72/cfe59f0f-a327-4aa8-9bff-b25f0075981c.png", link: "https://reddit.com" },
    { name: "TikTok", src: "/__l5e/assets-v1/225de63b-b218-48d3-8029-2e05d94b05bf/76e56af4-c8eb-4b94-9e1b-25c02adc9315.png", link: "https://tiktok.com" },
    { name: "Discord", src: "/__l5e/assets-v1/e9537c3d-c7ed-466b-bf9a-d545c8f7f15c/3e65c4a4-0ec1-47de-a89e-144fd3914c86.png", link: "https://discord.com" },
    { name: "YouTube", src: "/__l5e/assets-v1/7a417ebf-333d-4b9b-952d-e5f0363d0c07/00ca65fe-e177-4f73-9942-3d47c99fc997.png", link: "https://youtube.com" },
    { name: "Twitter/X", src: "/__l5e/assets-v1/19e2590b-6d16-40e4-9d08-cd1d17161996/a0ecb7e0-422e-4e2a-8361-0f4d90332dc5.png", link: "https://x.com" },
    { name: "Instagram", src: "/__l5e/assets-v1/7a234817-afa8-4731-ae2f-532df2d15382/d0c4f228-e3bc-4b24-be3d-4fc205ebc36f.png", link: "https://instagram.com" },
    { name: "Facebook", src: "/__l5e/assets-v1/e30be03d-b076-4414-95de-c8bcfe72370c/39d11692-fef2-4bd7-9273-6cae480df2bc.png", link: "https://facebook.com" },
  ];

  return (
    <div className="mt-6" dir="ltr">
      {/* Desktop/tablet heading */}
      <h3 className="hidden md:block text-white font-bold mb-4 text-center">Follow Us</h3>
      {/* Mobile heading (matches screenshot) */}
      <h3 className="md:hidden text-white text-sm font-medium mb-3 text-left">Follow us on</h3>

      {/* Desktop/tablet layout */}
      <div className="hidden md:flex justify-center flex-wrap gap-5 mx-auto max-w-2xl">
        {socialIcons.map((icon) => (
          <motion.a
            key={icon.name}
            href={icon.link}
            target="_blank"
            rel="noopener noreferrer"
            className="social-icon-container optimize-animation"
            initial={{ y: 0, x: 0 }}
            animate={{
              y: [0, -5, 0, 5, 0],
              x: [0, 3, 0, -3, 0],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              repeatType: "mirror",
              ease: "easeInOut",
              delay: Math.random() * 2, // Random delay for each icon to create variety
            }}
            whileHover={{ scale: 1.15, y: -3 }}
          >
            <div className="w-10 h-10 md:w-11 md:h-11 rounded-lg overflow-hidden flex items-center justify-center">
              <img
                src={icon.src}
                alt={icon.name}
                className="w-full h-full object-cover"
                width="44"
                height="44"
                loading="lazy"
                decoding="async"
              />
            </div>
          </motion.a>
        ))}
      </div>

      {/* Mobile layout - two rows with different spacing */}
      <div className="md:hidden flex flex-col w-full">
        {/* First row - balanced horizontal spacing */}
        <div className="flex gap-[17px] w-full">
          {(["Facebook", "Instagram", "Twitter/X", "YouTube", "Discord"] as const).map((name) => {
            const icon = socialIcons.find((i) => i.name === name);
            if (!icon) return null;
            return (
              <a
                key={icon.name}
                href={icon.link}
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon-container"
              >
                <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center">
                  <img
                    src={icon.src}
                    alt={icon.name}
                    className="w-full h-full object-cover"
                    width="32"
                    height="32"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </a>
            );
          })}

          <Link to="/contact-us" className="social-icon-container" aria-label="Contact us">
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center">
              <img
                src="/__l5e/assets-v1/f5d41c17-6a93-4063-8549-15a1abbbe4b1/mail-icon.jpeg"
                alt="Contact"
                className="w-full h-full object-cover"
                width="32"
                height="32"
                loading="lazy"
                decoding="async"
              />
            </div>
          </Link>
        </div>

        {/* Second row - more vertical spacing from first row */}
        <div className="flex gap-[17px] w-full mt-3">
          {(["TikTok", "Reddit"] as const).map((name) => {
            const icon = socialIcons.find((i) => i.name === name);
            if (!icon) return null;
            return (
              <a
                key={icon.name}
                href={icon.link}
                target="_blank"
                rel="noopener noreferrer"
                className="social-icon-container"
              >
                <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center">
                  <img
                    src={icon.src}
                    alt={icon.name}
                    className="w-full h-full object-cover"
                    width="32"
                    height="32"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SocialMediaIcons;
