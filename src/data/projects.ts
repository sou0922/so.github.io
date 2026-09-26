import type { LocalizedText } from '../i18n/Language';

export interface Project {
  id: string;
  title: LocalizedText;
  category: 'Journal' | 'Project' | 'Business contest' | 'Presentation & demo' | 'Research' | 'Poster' | 'Domestic conference' | 'International conference';
  year: string;
  authors?: LocalizedText;
  venue?: LocalizedText;
  description: LocalizedText;
  link?: string;
  linkLabel?: string;
}

const posterAuthors = {
  en: 'So Tamaki, Takanori Hara, Shoji Kasahara',
  ja: '玉木 颯、原 崇徳、笠原 正治',
};

const nvidiaWorkshop = {
  category: 'Presentation & demo',
  authors: { en: 'So Tamaki', ja: '玉木 颯' },
  venue: 'NVIDIA Student Ambassador Workshop',
} as const;

export const projects: Project[] = [
  {
    id: '01',
    title: 'Energy-Efficient Federated Learning via Reinforcement Learning-Based Dynamic Epoch Control',
    category: 'Journal',
    year: '2026',
    authors: 'So Tamaki, Kimihiro Mizutani',
    venue: 'IEEJ Transactions on Electrical and Electronic Engineering, Vol. 21, No. 12',
    description: {
      en: 'Used reinforcement learning to adjust local training epochs and reduce energy use in federated learning.',
      ja: '強化学習でエポック数を動的に調整し、連合学習の消費電力を抑える手法を提案。',
    },
    link: 'https://onlinelibrary.wiley.com/doi/10.1002/tee.70324',
    linkLabel: 'Details',
  },
  {
    id: 'rising-2026',
    title: {
      en: 'On Fault-Tolerant Split Inference through Redundant Split Model Placement and Dynamic Route Switching using SRv6',
      ja: '分割モデルの冗長配置とSRv6による動的経路切替を用いた耐障害分割推論に関する一検討',
    },
    category: 'Poster',
    year: '2026.12',
    authors: posterAuthors,
    venue: { en: 'IEICE RISING 2026', ja: '電子情報通信学会 RISING 2026' },
    description: {
      en: 'Used SRv6 to redirect inference to a backup node when a compute node fails.',
      ja: '計算ノードの故障時に、SRv6で予備ノードへ処理を切り替えて分割推論を継続する手法を提案。',
    },
    link: 'https://ken.ieice.org/ken/paper/2026120222BD/',
    linkLabel: 'Details',
  },
  {
    id: 'icetc-2026',
    title: 'Performance Analysis of Multipath TCP-based Multi-hop Split Inference',
    category: 'Poster',
    year: '2026.11',
    authors: posterAuthors,
    venue: 'ICETC 2026 (P1-09)',
    description: {
      en: 'Analyzed the performance of multi-hop split inference over Multipath TCP.',
      ja: 'Multipath TCPを使い、複数のノードで推論を分担するマルチホップ分割推論の性能を分析。',
    },
    link: 'https://www.ieice.org/cs/icetc/doc/ICETC2026_program.pdf#page=4',
    linkLabel: 'Details',
  },
  {
    id: '03',
    ...nvidiaWorkshop,
    title: { en: 'Federated Learning Powered by Digital Twins', ja: 'デジタルツインを活用した連合学習' },
    year: '2026.02',
    description: {
      en: 'Demonstrated real-time synchronization between an Isaac Sim digital twin and a federated learning workflow.',
      ja: 'Isaac Sim上のデジタルツインと連合学習をリアルタイムに同期するデモを実施。',
    },
  },
  {
    id: '04',
    ...nvidiaWorkshop,
    title: { en: 'Streaming Omniverse Virtual Environments to HMDs', ja: 'Omniverse仮想環境のHMDへの配信' },
    year: '2025.08',
    description: {
      en: 'Streamed an Omniverse virtual environment to Apple Vision Pro and Meta Quest in real time.',
      ja: 'Omniverseの仮想環境をApple Vision ProとMeta Questにリアルタイムで配信するデモを実施。',
    },
  },
  {
    id: '02',
    title: 'Kimunect',
    category: 'Project',
    year: '',
    description: {
      en: 'A web app that connects tutors and students and manages daily operations at a tutoring center.',
      ja: '学習塾の講師と生徒をつなぎ、日々の教室業務を一元管理するWebアプリ。',
    },
    link: 'https://github.com/sou0922/kimunect-demo',
    linkLabel: 'Github',
  },
  {
    id: 'misumaru',
    title: 'MISUMARU',
    category: 'Business contest',
    year: '',
    description: {
      en: 'Developed an app that helps teams share and reuse practical knowledge. The project was selected as a finalist in a business contest and received a cash prize.',
      ja: '業務のノウハウをチームで共有・再活用するアプリを開発。ビジネスコンテストでファイナリストに選出され、賞金を獲得。',
    },
    link: 'https://youtu.be/xSOrmM3CMG8?t=4381',
    linkLabel: 'Presentation video',
  },
];
