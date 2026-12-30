/*
  System design entries. To add a new public repository, copy one object and fill it in.
  Images: put a 1600 px WebP (inline) and a full-size WebP (viewer) in assets/, and give the true pixel size
  of the original diagram in width and height so the page reserves the right space.
*/
window.SYSTEMS = [
  {
    id: 'battery',
    title: 'AI Battery Fleet Trading Platform',
    tagline: 'Forecast, optimise, risk-gate and dispatch, every 30 minutes',
    repo: 'https://github.com/noufasunkesula/battery-fleet-trading',
    image: { inline: 'assets/battery-1600.webp', full: 'assets/battery-full.webp', width: 3877, height: 3091 },
    alt: 'Architecture of the battery fleet trading platform on AWS: EventBridge Scheduler starts a Step Functions loop of ingest, plan, a seven-check risk gate and dispatch to battery digital twins over AWS IoT Core, with S3 and DynamoDB state, a Bedrock copilot behind Guardrails, CloudWatch and X-Ray observability and a keyless GitHub OIDC supply chain.',
    useCase: 'A fleet of grid batteries earns its return by charging when power is cheap and discharging when it is expensive. Trade too hard and the batteries wear out faster than they pay back. The fleet needs a plan every half hour that is profitable, safe to execute and explainable to the people who answer for it.',
    parts: [
      ['Orchestration', 'EventBridge Scheduler starts a Step Functions loop every settlement period: Ingest, Plan, Risk gate, Dispatch.'],
      ['Forecast and plan', 'Quantile forecasts with calibrated uncertainty feed a fleet-wide MILP that prices battery wear into every MWh.'],
      ['Risk gate', 'Seven deterministic checks approve every plan. Any failure, or any error, holds the fleet at 0 MW.'],
      ['Dispatch', 'Approved setpoints go to battery digital twins over AWS IoT Core, and telemetry flows back to DynamoDB.'],
      ['Audit and copilot', 'A SHA-256 hash-chained ledger in S3 records every decision. A Bedrock copilot behind Guardrails can only quote that record.'],
      ['Delivery', 'Five CI security gates and GitHub OIDC into AWS. No long-lived access keys anywhere.']
    ],
    impact: [
      ['+23%', 'revenue versus the persistence baseline, on 245 days of real GB market data'],
      ['67%', 'of the perfect-foresight ceiling captured'],
      ['~20 s', 'for one full decision on AWS']
    ]
  },
  {
    id: 'airline',
    title: 'AI Airline Disruption Recovery Platform',
    tagline: 'Re-plans aircraft and crews every operating hour',
    repo: 'https://github.com/noufasunkesula/airline-disruption-recovery',
    image: { inline: 'assets/airline-1600.webp', full: 'assets/airline-full.webp', width: 3905, height: 3235 },
    alt: 'Architecture of the airline disruption recovery platform on AWS: an ATC advisory pipeline with Amazon Nova and a validator, an hourly Step Functions recovery loop with an aircraft MILP, a crew CP-SAT model and a six-check plan guard, S3 and DynamoDB state, a copilot with what-if fan-out, observability and a keyless supply chain.',
    useCase: 'When a storm closes a hub, an airline has to decide every hour which flights to delay or cancel, which aircraft flies what, and which crews can still legally fly. Get it wrong and aircraft and crews end up in the wrong cities, and the disruption lasts for days after the weather clears.',
    parts: [
      ['Recovery loop', 'An hourly Step Functions loop snapshots the network, solves, guards and publishes, or halts.'],
      ['Aircraft', 'A time-space MILP decides delays, cancellations and aircraft positions within airport slot limits.'],
      ['Crew', 'A CP-SAT model rebuilds legal crew duties and feeds back what it cannot cover.'],
      ['Plan guard', 'Six deterministic checks approve the plan before anything moves. Every published flight is legal.'],
      ['ATC advisories', 'Amazon Nova reads free-text advisories, and a deterministic validator decides whether they reach the planner.'],
      ['Copilot and delivery', 'A guard-railed copilot explains decisions from read-only tools. CI gates and GitHub OIDC, no access keys.']
    ],
    impact: [
      ['$197M', 'less disruption cost than a reactive recovery desk, replayed on the January 2026 winter storm'],
      ['97.1%', 'of flights on time, up from 87.0%'],
      ['6 s', 'median time for a full network re-plan']
    ]
  }
];
