const knowledgeData = {
  research: [
    {
      title: "Low-Cost Air Quality Mapping in Urban Campuses",
      abstract:
        "A student-led study examining PM2.5 variation across campus walkways using portable sensors and open weather data.",
      findings: [
        "Peak PM2.5 values appeared near high-traffic intersections during rush hours.",
        "Green corridors showed consistently lower particulate concentration.",
        "Weekend averages were 21% lower than weekday averages."
      ],
      impact:
        "The findings support location-aware route planning and small-scale environmental interventions around student spaces.",
      references: [
        { label: "WHO Air Quality Guidelines", url: "https://www.who.int/publications/i/item/9789240034228" },
        { label: "EPA Particulate Matter Basics", url: "https://www.epa.gov/pm-pollution/particulate-matter-pm-basics" }
      ],
      authors: ["Maya Chen", "Arjun Patel", "Nora Ibrahim"]
    },
    {
      title: "Prompt Design Patterns for Reliable Study Assistance",
      abstract:
        "Comparative analysis of prompt structures for improving factual reliability and citation quality in AI-assisted note taking.",
      findings: [
        "Structured prompts with explicit constraints reduced hallucinated claims.",
        "Citation reminders increased verifiable references by 37%.",
        "Multi-step prompts improved summary consistency across complex topics."
      ],
      impact:
        "The project offers practical prompt templates that improve trust in AI-supported learning workflows.",
      references: [
        { label: "NIST AI Risk Management Framework", url: "https://www.nist.gov/itl/ai-risk-management-framework" },
        { label: "OpenAI Prompting Guide", url: "https://platform.openai.com/docs/guides/prompt-engineering" }
      ],
      authors: ["Luis Romero", "Isha Kulkarni"]
    }
  ],
  experiments: [
    {
      title: "Battery Life Optimization on Student Laptops",
      objective:
        "Measure how power profiles and browser tab management influence battery runtime during coursework.",
      materials: [
        "3 mid-range laptops (Windows, macOS, Linux)",
        "Battery monitoring software",
        "Standardized browsing and note-taking workload"
      ],
      steps: [
        "Set baseline with default system settings and full battery charge.",
        "Run 2-hour workload cycles with controlled tab counts (5, 15, 30).",
        "Repeat with optimized settings: reduced brightness, background app limits, and energy saver mode.",
        "Record battery drop every 15 minutes and compare averages."
      ],
      observations: [
        "High tab counts increased background CPU spikes.",
        "Brightness reduction alone yielded notable runtime gains.",
        "Combined optimizations produced the most stable discharge curve."
      ],
      results:
        "Average battery runtime increased by 18% with optimized settings under equivalent workload.",
      conclusion:
        "Simple behavioral and system-level adjustments can significantly extend study-session battery life.",
      contributors: ["Eva Novak", "Samir Khan", "Jules Park"]
    },
    {
      title: "Memory Recall vs. Note Format",
      objective:
        "Evaluate whether visual mind maps or linear notes improve short-term recall after 24 hours.",
      materials: [
        "20 volunteer participants",
        "Two note templates (mind map and linear)",
        "Standardized 12-minute lecture video"
      ],
      steps: [
        "Randomly assign participants to note format groups.",
        "Present lecture video and collect notes.",
        "Administer immediate recall quiz and delayed recall quiz at 24 hours.",
        "Compare score distributions across groups."
      ],
      observations: [
        "Mind-map users showed stronger conceptual link recall.",
        "Linear note users captured more exact wording.",
        "Both groups improved when notes included explicit questions."
      ],
      results:
        "Mind maps performed better in conceptual questions (+12%), while linear notes performed slightly better in factual detail (+5%).",
      conclusion:
        "Hybrid note-taking strategies may produce the most balanced learning outcomes.",
      contributors: ["Riya Sen", "Omar Haddad"]
    }
  ],
  tools: [
    {
      name: "Connected Papers",
      description: "Visual graph for discovering related academic publications from a seed paper.",
      category: "Research",
      usefulness:
        "Helps users quickly map literature neighborhoods and identify seminal works.",
      link: "https://www.connectedpapers.com"
    },
    {
      name: "Overleaf",
      description: "Collaborative LaTeX editor for academic writing and technical documents.",
      category: "Productivity",
      usefulness:
        "Supports real-time collaboration, version history, and publication-friendly formatting.",
      link: "https://www.overleaf.com"
    },
    {
      name: "JupyterLab",
      description: "Interactive environment for coding, data analysis, and experiment notebooks.",
      category: "Coding",
      usefulness:
        "Combines code, output, and narrative notes in one reproducible workflow.",
      link: "https://jupyter.org"
    },
    {
      name: "Elicit",
      description: "AI research assistant for exploring papers and extracting key insights.",
      category: "AI",
      usefulness:
        "Speeds up evidence gathering and synthesis for literature reviews.",
      link: "https://elicit.com"
    }
  ],
  contributors: [
    { name: "Maya Chen", interests: ["Environmental Science", "Data Visualization"], contributions: 7 },
    { name: "Arjun Patel", interests: ["IoT Systems", "Sustainability"], contributions: 5 },
    { name: "Nora Ibrahim", interests: ["Public Health", "Urban Analytics"], contributions: 4 },
    { name: "Isha Kulkarni", interests: ["Human-Computer Interaction", "AI Literacy"], contributions: 6 },
    { name: "Omar Haddad", interests: ["Cognitive Science", "Learning Design"], contributions: 3 }
  ]
};
