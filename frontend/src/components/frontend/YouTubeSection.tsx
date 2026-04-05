import { Youtube, Users, Play, TrendingUp, Calendar, ChevronRight, ExternalLink, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useInView } from "@/hooks/useInView";

const YouTubeSection = () => {
  const { t } = useLanguage();
  const { ref, isInView } = useInView<HTMLDivElement>({ threshold: 0.2 });
  const [channelStats, setChannelStats] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const channelUrl = "https://www.youtube.com/@ClassesbyKoustav";
  const channelHandle = "@ClassesbyKoustav";
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

  useEffect(() => {
    const fetchYouTubeData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch channel stats
        console.log("Fetching stats...");
        const statsResponse = await fetch(`${API_BASE_URL}/stats`);
        const statsData = await statsResponse.json();
        console.log("Stats data:", statsData);
        
        if (!statsData.error) {
          setChannelStats(statsData);
        } else {
          setError(`Stats error: ${statsData.error}`);
        }

        // Fetch latest videos
        console.log("Fetching videos...");
        const videosResponse = await fetch(`${API_BASE_URL}/videos?max_results=3`);
        const videosData = await videosResponse.json();
        console.log("Videos data:", videosData);
        
        if (!videosData.error && videosData.videos) {
          setVideos(videosData.videos);
        } else if (videosData.error) {
          setError(`Videos error: ${videosData.error}`);
        }
      } catch (err) {
        console.error('Error fetching YouTube data:', err);
        setError(`Connection error: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchYouTubeData();
  }, []);

  // Format view count
  const formatViews = (views) => {
    if (!views) return "0 views";
    const num = parseInt(views);
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M views';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K views';
    return num + ' views';
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Prepare stats for display
  const stats = channelStats ? [
    { icon: Users, label: t.youtube.subscribers, value: channelStats.subscribers },
    { icon: Play, label: t.youtube.videos, value: channelStats.videoCount },
    { icon: TrendingUp, label: t.youtube.totalViews, value: formatViews(channelStats.viewCount).replace(' views', '') },
    { icon: Calendar, label: t.youtube.joined, value: new Date(channelStats.publishedAt).getFullYear() }
  ] : [];

  return (
    <section className="py-16 sm:py-24 container max-w-5xl px-4 sm:px-6">
      <div className="border-t border-border pt-16">
        <div className="flex items-center justify-between mb-8">
          <p className="text-sm sm:text-base font-semibold tracking-widest uppercase text-muted-foreground">
            {t.youtube.title}
          </p>
          <a
            href={channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-accent text-sm hover:gap-2 transition-all"
          >
            <Youtube className="w-4 h-4" />
            <span>{t.youtube.visitChannel}</span>
            <ChevronRight className="w-3 h-3" />
          </a>
        </div>

        <div
          ref={ref}
          className={`transition-all duration-700 transform ${
            isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
        {/* Main description with channel handle */}
        <div className="mb-10 max-w-2xl">
          <p className="text-foreground text-lg leading-relaxed mb-3">
            {t.youtube.description}{" "}
            <a 
              href={channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline inline-flex items-center gap-1"
            >
              {channelHandle} <ExternalLink className="w-3 h-3" />
            </a>
          </p>
          <p
            className="text-muted-foreground text-base"
            dangerouslySetInnerHTML={{ __html: t.youtube.description2 }}
          />
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-red-500">{error}</p>
            <p className="text-sm mt-2">Please check back later.</p>
          </div>
        )}

        {/* Stats Grid */}
        {!loading && !error && channelStats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {stats.map((stat, index) => (
              <div 
                key={index}
                className="border border-border rounded-lg p-4 text-center hover:border-accent/50 transition-colors"
              >
                <stat.icon className="w-5 h-5 text-accent mx-auto mb-2" />
                <p className="text-xl font-semibold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Latest Videos */}
        {!loading && !error && videos.length > 0 && (
          <div className="mb-10">
            <h3 className="text-sm font-medium text-foreground mb-4">{t.youtube.latestVideos}</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {videos.map((video, index) => (
                <a
                  key={index}
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <div className="relative mb-2 rounded-lg overflow-hidden border border-border group-hover:border-accent transition-colors">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full aspect-video object-cover"
                      onError={(e) => {
                        const img = e.target as HTMLImageElement;
                        img.src = "https://via.placeholder.com/320x180?text=Video+Thumbnail";
                      }}
                    />
                    <div className="absolute bottom-1 right-1 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded">
                      {video.duration}
                    </div>
                  </div>
                  <h4 className="text-sm font-medium text-foreground group-hover:text-accent transition-colors line-clamp-2">
                    {video.title}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1">{formatViews(video.views)}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDate(video.publishedAt)}
                  </p>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* CTA Buttons */}
        <div className="flex flex-wrap gap-4">
          <a
            href={channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-red-600 text-white text-sm px-6 py-3 rounded-lg hover:bg-red-700 transition-colors"
          >
            <Youtube className="w-4 h-4" />
            {t.youtube.subscribe.replace('{channel}', channelHandle)}
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 border border-foreground text-foreground text-sm px-6 py-3 rounded-lg hover:bg-foreground hover:text-background transition-colors"
          >
            {t.youtube.requestTopic}
          </a>
        </div>

        {/* Channel Link and Note */}
        <div className="mt-8 border-t border-border pt-6">
          <p className="text-xs text-muted-foreground">
            {t.youtube.channelNote.replace('{channel}', channelHandle)}
          </p>
        </div>
        </div>
      </div>
    </section>
  );
};

export default YouTubeSection;