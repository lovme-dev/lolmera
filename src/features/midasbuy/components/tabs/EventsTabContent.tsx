import { useState } from "react";
import { format } from "date-fns";
import { ChevronDown, ChevronRight, Play, X } from "lucide-react";
import {
  eventsNewsItems,
  eventsVideos,
  eventsGuides,
  eventsFaqs,
} from "@/features/midasbuy/data/eventsContent";

const getYouTubeEmbedUrl = (url: string) => {
  const videoId = url.match(
    /(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([^&?/]+)/
  )?.[1];
  return videoId
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0&showinfo=0`
    : url;
};

const INITIAL_VIDEOS = 10;

const EventsTabContent = () => {
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);
  const [showAllVideos, setShowAllVideos] = useState(false);
  const [openGuide, setOpenGuide] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const visibleVideos = showAllVideos
    ? eventsVideos
    : eventsVideos.slice(0, INITIAL_VIDEOS);

  return (
    <div className="py-6 px-4">
      <div className="max-w-6xl mx-auto">
        {/* LATEST NEWS */}
        <section className="mb-10">
          <h2 className="text-lg md:text-xl text-white font-bold tracking-wide mb-4">
            LATEST NEWS
          </h2>

          <div className="grid grid-cols-2 gap-3 md:gap-4">
            {eventsNewsItems.map((item) => (
              <a
                key={item.id}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-midasbuy-navy/40 rounded-lg overflow-hidden hover:bg-midasbuy-navy/60 transition-all duration-300"
              >
                <div className="relative">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="w-full aspect-video object-cover transform transition-transform group-hover:scale-105 duration-300"
                  />
                  {item.endDate && (
                    <div
                      className="absolute top-2 left-2 text-white text-[9px] md:text-[10px] px-2 py-0.5 rounded-full font-medium shadow-lg"
                      style={{
                        background:
                          "linear-gradient(90deg, #00c6ff 0%, #0072ff 100%)",
                      }}
                    >
                      Ends in {format(new Date(item.endDate), "yyyy-MM-dd")}
                    </div>
                  )}
                </div>

                <div className="p-2.5 md:p-3">
                  <h3 className="text-white text-xs md:text-sm font-medium mb-1.5 line-clamp-2 group-hover:text-blue-400 transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex items-center text-[10px] md:text-xs text-gray-400">
                    <span className="font-medium">{item.publisher}</span>
                    <span className="mx-1.5">·</span>
                    <span>{format(new Date(item.date), "yyyy-MM-dd")}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* VIDEO TUTORIALS */}
        <section className="mb-10">
          <h2 className="text-lg md:text-xl text-white font-bold tracking-wide mb-4">
            VIDEO TUTORIALS
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {visibleVideos.map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => setPlayingVideo(video.youtubeUrl)}
                className="group text-left"
              >
                <div className="relative rounded-lg overflow-hidden aspect-video mb-2">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                      <Play className="w-6 h-6 text-white fill-white" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-10 bg-linear-to-t from-black/80 to-transparent" />
                  <div className="absolute bottom-2 left-2 flex items-center gap-1 text-white text-[10px] md:text-xs">
                    <Play className="w-3 h-3 fill-white" />
                    <span className="font-medium">{video.views}</span>
                  </div>
                  <div className="absolute bottom-2 right-2 text-white text-[10px] md:text-xs font-medium">
                    {video.duration}
                  </div>
                </div>
                <h3 className="text-white text-xs md:text-sm font-medium line-clamp-2 mb-1 group-hover:text-blue-400 transition-colors">
                  {video.title}
                </h3>
                <p className="text-gray-400 text-[10px] md:text-xs">{video.date}</p>
              </button>
            ))}
          </div>

          {!showAllVideos && eventsVideos.length > INITIAL_VIDEOS && (
            <div className="flex justify-center mt-5">
              <button
                type="button"
                onClick={() => setShowAllVideos(true)}
                className="flex items-center gap-1 px-5 py-2 rounded-full border border-[#00c6ff]/40 bg-midasbuy-navy/50 text-[#00c6ff] text-xs font-medium hover:bg-midasbuy-navy/80 transition-colors"
              >
                More
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </section>

        {/* GUIDES */}
        <section className="mb-10">
          <h2 className="text-lg md:text-xl text-white font-bold tracking-wide mb-4">
            GUIDES
          </h2>

          <div className="bg-midasbuy-navy/40 rounded-xl divide-y divide-white/5">
            {eventsGuides.map((item, index) => (
              <div key={item.question}>
                <button
                  type="button"
                  onClick={() => setOpenGuide(openGuide === index ? null : index)}
                  className="w-full flex items-start gap-3 px-4 py-4 text-left hover:bg-white/5 transition-colors"
                >
                  <span className="mt-1.5 w-2.5 h-2.5 rotate-45 bg-[#2b7fff] shrink-0" />
                  <span className="flex-1 text-white text-sm md:text-base">
                    {item.question}
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 text-gray-400 shrink-0 mt-1 transition-transform ${
                      openGuide === index ? "rotate-90" : ""
                    }`}
                  />
                </button>
                {openGuide === index && (
                  <p className="px-4 pb-4 pl-11 text-xs md:text-sm text-gray-300 leading-relaxed">
                    {item.answer}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="text-lg md:text-xl text-white font-bold tracking-wide mb-4">
            FAQ
          </h2>

          <div className="space-y-3">
            {eventsFaqs.map((item, index) => (
              <div
                key={item.question}
                className="bg-midasbuy-navy/40 rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full flex items-start gap-3 px-4 py-4 text-left hover:bg-white/5 transition-colors"
                >
                  <span className="mt-1.5 w-2.5 h-2.5 rotate-45 bg-[#2b7fff] shrink-0" />
                  <h3 className="flex-1 text-white text-sm md:text-base">
                    {item.question}
                  </h3>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 shrink-0 mt-1 transition-transform ${
                      openFaq === index ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === index && (
                  <p className="px-4 pb-4 pl-11 text-xs md:text-sm text-gray-300 leading-relaxed">
                    {item.answer}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Video player modal */}
      {playingVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          onClick={() => setPlayingVideo(null)}
        >
          <button
            type="button"
            onClick={() => setPlayingVideo(null)}
            className="absolute top-4 right-4 z-50 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            aria-label="Close video"
          >
            <X className="w-6 h-6 text-white" />
          </button>
          <div
            className="relative w-full max-w-4xl aspect-video"
            onClick={(e) => e.stopPropagation()}
          >
            <iframe
              src={getYouTubeEmbedUrl(playingVideo)}
              title="Midasbuy video"
              className="w-full h-full rounded-lg"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsTabContent;
