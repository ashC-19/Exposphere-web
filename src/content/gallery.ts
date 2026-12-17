// Gallery page wording (5.5). DRAFT for owner/client review: no claims about real projects, clients or results.
export const gallery = {
  metaDescription: "Photographs from events planned and delivered by ExpoSphere Events: exhibitions, corporate events, weddings, concerts and more.",
  heading: "Gallery",
  intro: "Moments from the events we plan and deliver: the venues, the stages and the people who make each day memorable.",
  highlights: "Highlights",
  closing: {
    heading: "Picture your own event here",
    text: "Tell us what you are planning and we will help you bring it to life.",
  },
  showreelHeading: "Watch the showreel",
} as const;

/**
 * Showreel (Q-5.5-2): only an approved video from the official YouTube channel. Set at launch; null hides the section.
 * `videoId` is the 11-character YouTube id; the poster is an image path from /public (decorative: the play button carries the name).
 */
export const showreel: null | { videoId: string; title: string; poster: { src: string } } = null;
