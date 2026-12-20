import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

const body = `# Cnncted

> Cnncted is a creative marketing agency from Amsterdam, the Netherlands. One small team runs a brand's whole online presence: strategy and brand, content and production (photo and video), social media and community management, and paid social and growth. The crew plans the shoot, holds the camera, edits and reports on the numbers themselves.

Sectors: hospitality (restaurants, bars, nightlife), sport (football clubs and players), lifestyle and automotive, events and culture (festivals, award shows).

Contact: info@cnnctedmedia.com. Replies within one business day. Calls can be booked online from the contact page.

## Pages

- [Home](${SITE_URL}/en): what Cnncted does, selected work, services, process
- [Work](${SITE_URL}/en/work): all projects
- [Hospitality case](${SITE_URL}/en/work/hospitality): rooftop content for LuminAir Amsterdam, plus menu photography and nightlife content for a fine-dining kitchen and bar in Amsterdam
- [Sport case](${SITE_URL}/en/work/sport): the Barça Academy aftermovie, plus matchday and behind-the-scenes content for a first-team squad
- [Lifestyle case](${SITE_URL}/en/work/lifestyle): on-the-road content for a lifestyle and automotive audience
- [Events case](${SITE_URL}/en/work/events): festival, awards and nightlife coverage, including VYRA club nights and the Diversity Sport Awards
- [About](${SITE_URL}/en/about): the team and how they work
- [Contact](${SITE_URL}/en/contact): project enquiry form and call booking

## Services

- Strategy & brand: positioning, visual identity, creative direction, content strategy
- Content & production: photography, video production, social-first content, campaign concepts
- Social & community: platform management, community and engagement, captions and copy, monthly reporting
- Paid & growth: Meta, TikTok and Google ads, influencer collaborations, campaign amplification, performance reporting
`;

export function GET() {
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
