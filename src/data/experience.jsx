import React from 'react';
import { links } from './profile';
import { Note } from '../components/HoverNote.jsx';
import Tele from '../components/Tele.jsx';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

// The two Nvidia charts in the JC's PCs entry (Jason's screenshots).
const NVDA_SOLD = '/involvements/nvda-sold-nov-2021.jpg';
const NVDA_SINCE = '/involvements/nvda-since.jpg';
const nvdaSold = <img className="note-chart note-chart-big" src={NVDA_SOLD} width="1408" height="977" style={{ '--ratio': 1.441 }} alt="Nvidia's share price, 2018 to 2022, up 677% to its November 2021 peak" />;
const nvdaSince = <img className="note-chart note-chart-big" src={NVDA_SINCE} width="1408" height="849" style={{ '--ratio': 1.658 }} alt="Nvidia's share price through 2026: the November 2021 peak of about $33 looks tiny next to the later climb past $225" />;
const party = <Note text={nvdaSold}>🎉</Note>;
const pcBoxes = (
  <>
    <img className="note-photo" src="/involvements/pc-boxes.jpg" width="750" height="1000" alt="Jason on the basement floor, leaning back against a couch piled with PC part boxes" />
    The end of an era, Aug 2023
  </>
);

export const linkedinUrl = links.linkedin;

// kind: 'work' | 'education' | 'volunteer'. highlight: shown by default in a condensed view.
// orgUrl: the organisation's own site (its name links there). link: a project/paper link shown when open.
export const experiences = [
  {
    id: 13,
    role: 'Student Team Organizer',
    company: 'Cambridge Boston Alignment Initiative',
    period: 'Sep 2026 - Present',
    description: (
      <>
        Helping run MIT's AI safety group (<a href="https://mitaialignment.org/" {...ext}>MAIA</a>), and some shared programming with Harvard's (<a href="https://haist.ai/" {...ext}>AIST</a>). Recently I've been focused on organizing AIST/MAIA's three fall <a href="https://mitaialignment.org/getinvolved/#workshops" {...ext}>workshops</a>.
      </>
    ),
    short: "Helping run MIT's AI safety group and organizing AIST/MAIA's fall workshops.",
    orgUrl: 'https://www.cbai.ai/',
    kind: 'work',
    current: true,
    highlight: true,
  },
  {
    id: 12,
    role: 'Co-director',
    company: 'AI Safety Seeding Initiative',
    period: 'June 2026 - Present',
    description: (
      <>
        Actively sourcing and supporting founders of AI safety university groups. This is an expanded version of my original Bootloader Initiative from May.
      </>
    ),
    short: 'Sourcing and supporting founders of AI safety university groups.',
    orgUrl: 'https://aisafetyseeding.org/',
    kind: 'work',
    current: true,
    highlight: true,
  },
  {
    id: 1,
    role: 'Co-founder and Former President',
    company: 'Virginia AI Security Initiative',
    period: 'Aug 2025 - May 2026',
    description: 'Created an environment that enabled the UVA community to engage with and take action on AI risks. Focused on team management, effective recruitment, event coordination, and creating + leading VAISI\'s AI Governance Fellowship.',
    short: "Built UVA's AI risk community; led recruitment, events, and the AI Governance Fellowship.",
    link: 'https://vaisi.org',
    orgUrl: 'https://www.vaisi.org/',
    kind: 'work',
    current: false,
    highlight: true,
  },
  {
    id: 2,
    role: 'Pathfinder Fellow and Mentor',
    company: 'Kairos',
    period: 'Aug 2025 - Present',
    description: (
      <>
        <span className="work-part"><strong>Fellow</strong>, Fall &rsquo;25. Received mentorship, community, and funding crucial for establishing VAISI.</span>
        <span className="work-part"><strong>Mentor</strong>, Fall &rsquo;26. Mentoring university group founders at BYU, Dartmouth, and UNC.</span>
        <span className="work-part"><strong>Mentor</strong>, Spring &rsquo;26. Mentoring university group founders at Cornell and GMU.</span>
      </>
    ),
    short: "Fellow in Fall '25 (mentorship and funding for VAISI); mentor in Fall '26 for founders at BYU, Dartmouth, and UNC, and in Spring '26 at Cornell and GMU.",
    link: 'https://pathfinder.kairos-project.org/',
    orgUrl: 'https://kairos-project.org/',
    kind: 'work',
    current: true,
    highlight: false,
  },
  {
    id: 3,
    role: 'Intensive AGI Strategy Course',
    company: 'BlueDot Impact',
    period: 'Jan 2025',
    description: 'Learned about trends, risks, stakeholders, and proposed frameworks for steering AI towards beneficial outcomes. Still working on final project',
    short: 'Studied AI trends, risks, stakeholders, and frameworks for beneficial outcomes.',
    link: 'https://bluedot.org/courses/agi-strategy',
    orgUrl: 'https://bluedot.org/',
    kind: 'work',
    current: false,
    highlight: false,
  },
  {
    id: 4,
    role: 'IT Summer Intern (Systems Engineering)',
    company: 'UPS',
    orgUrl: 'https://www.ups.com/',
    period: 'Jun 2024 - Aug 2024',
    description: 'Identified bottlenecks and coded a PowerShell script to automate system setup, reducing process time from 2-3hrs to seconds. Estimated anual savings ~$4,000. Won 3rd place in Google Cloud Vision AI Hackathon category.',
    short: 'Automated system setup with PowerShell, cutting 2-3hrs to seconds; ~$4,000 annual savings.',
    kind: 'work',
    current: false,
    highlight: false,
  },
  {
    id: 5,
    role: 'Undergraduate Research Assistant',
    company: 'UVA Engineering Link Lab',
    period: 'Sep 2023 - Sep 2024',
    description: 'Co-authored research paper for UbiComp/ISWC 2024. Spearheaded research on musical chords and emotionality, conducting qualitative and quantitative user studies.',
    short: 'Co-authored UbiComp/ISWC 2024 paper on musical chords and emotionality.',
    link: 'https://doi.org/10.1145/3675094.3678495',
    orgUrl: 'https://engineering.virginia.edu/labs-groups/link-lab',
    kind: 'work',
    current: false,
    highlight: false,
  },
  {
    id: 6,
    role: 'IT Summer Intern (Global Networking)',
    company: 'UPS',
    orgUrl: 'https://www.ups.com/',
    period: 'Jun 2023 - Aug 2023',
    description: 'Worked with SD-WAN, SNMP, and telemetry. Led front-end development for a team that placed top 10% in the UPS 2023 Hackathon.',
    short: 'Worked with SD-WAN, SNMP, telemetry; led front-end for top-10% hackathon team.',
    kind: 'work',
    current: false,
    highlight: false,
  },
  {
    id: 7,
    role: 'Founder + Operator',
    company: "JC's PCs",
    period: 'Aug 2019 - Aug 2022',
    description: (
      <>
        <span className="work-part">Flipping gaming PCs in my <Note text={pcBoxes}>basement</Note>.</span>
        <span className="work-part work-para">I made ~6k, got to upgrade my rig for &ldquo;free&rdquo; a bunch of times, and had my fair share of sketchy fb marketplace buying and selling experiences <Tele word=":)">:) Such a great high school hobby. Would highly recommend!</Tele></span>
        <span className="work-part work-para">
        Funnily enough, I first started investing for fun at the time, and my knowledge of companies was quite limited to PC part makers. I invested in Nvidia{' '}
        {/* One step per click: the underlined words open the next ones. */}
        <Tele word="in 2020" preload={[NVDA_SOLD, NVDA_SINCE]}>
          in 2020, then sold it in November{' '}
          <Tele word="2021" after={<> {party}</>}>
            2021 {party} I thought I was{' '}
            <Tele word="him">him, then <Note text={nvdaSince}>📈</Note></Tele>
          </Tele>
        </Tele>.
        </span>
      </>
    ),
    short: 'Flipping gaming PCs in my basement.',
    kind: 'work',
    current: false,
    highlight: false,
  },
  // Education
  {
    id: 8,
    role: 'B.S. Computer Engineering | AI Focal Path',
    company: 'University of Virginia',
    period: 'Aug 2022 - May 2026',
    description: (
      <>
        <a href="https://doi.org/10.18130/yqgv-1g90" {...ext}>Capstone + Thesis</a>
        {' · '}
        <a href="https://doi.org/10.1145/3675094.3678495" {...ext}>Extraneous research</a>
        <br />
        VAISI, Dsig, Trigon, chess club, and founding member of the{' '}
        <Note
          text={(
            <>
              <img className="note-photo" src="/now/Boomsticks_AFC_small.jpg" width="750" height="1000" alt="The Boomsticks on the banner at the AFC" />
              Find us in the AFC!
              <br />
              (3x IM Co-ed Volleyball Champs)
            </>
          )}
        >
          Boomsticks
        </Note>
        .
      </>
    ),
    short: 'Capstone + Thesis, research; VAISI, Dsig, Trigon, chess club, and the Boomsticks.',
    orgUrl: 'https://www.virginia.edu/',
    kind: 'education',
    current: false,
    highlight: true,
  },
  {
    id: 9,
    role: 'Engineering & Design Program',
    company: 'Ramapo High School',
    orgUrl: 'https://ramapo.rih.org/',
    period: 'Sep 2018 - Jun 2022',
    description: 'Chess Club President, Varsity Tennis Co-Captain.',
    short: 'Chess Club President, Varsity Tennis Co-Captain.',
    kind: 'education',
    current: false,
    highlight: false,
  },
  // Volunteering
  {
    id: 10,
    role: 'Volunteer',
    company: 'Families for Families NJ',
    orgUrl: 'https://www.families4families.com/',
    period: 'Oct 2018 - Aug 2025',
    description: 'Assisted in furniture collection and delivery for families transitioning out of homelessness. Translated (Spanish) at food pantries.',
    short: 'Furniture delivery for families leaving homelessness; Spanish translation at food pantries.',
    kind: 'volunteer',
    current: false,
    highlight: false,
  },
  {
    id: 11,
    role: '🔸Pledger',
    company: 'Giving What We Can',
    period: 'Sep 2025 - Present',
    description: 'Pledged to give at least 10% of lifetime income to effective charities.',
    short: 'Pledged at least 10% of lifetime income to effective charities.',
    link: 'https://www.givingwhatwecan.org/pledge',
    orgUrl: 'https://www.givingwhatwecan.org/',
    kind: 'volunteer',
    current: true,
    highlight: false,
  },
];
