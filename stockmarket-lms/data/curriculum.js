(function (global) {
  "use strict";

  const StockPath = (global.StockPath = global.StockPath || {});

  const MODULES = [
    {
      id: "mod-1",
      number: 1,
      level: "Beginner",
      title: "Indian Stock Market Basics",
      description: "How NSE & BSE work, Demat accounts, NIFTY 50 vs SENSEX, Indian order types (CNC, MIS, GTT), and market cycles.",
      estimatedMinutes: 30,
      lessons: [
        {
          id: "m1-l1",
          title: "How Shares, NSE, BSE & Demat Accounts Work",
          duration: "7 min",
          summary: "Understand what owning a share means and how Indian stock trades settle safely through SEBI-regulated exchanges.",
          sections: [
            {
              heading: "Why Companies Sell Shares",
              paragraphs: [
                "When an Indian company wants money to build a factory, launch products, or repay loans, it can invite the public to buy small pieces of ownership called shares through an IPO (Initial Public Offering). Once listed, shares trade daily between investors.",
                "As a shareholder, you benefit in two ways: the share price may rise over time as the business grows, and the company may pay cash Dividends directly into your bank account."
              ]
            },
            {
              heading: "NSE, BSE, SEBI & Your Demat Account",
              paragraphs: [
                "India has two main stock exchanges: NSE (National Stock Exchange) and BSE (Bombay Stock Exchange). Market hours run Monday to Friday from 9:15 AM to 3:30 PM IST. SEBI (Securities and Exchange Board of India) regulates brokers and companies to protect retail investors.",
                "To buy shares in India, you use a Trading Account (with a SEBI-registered broker) linked to a Demat Account held with CDSL or NSDL, which stores your shares digitally. Under India's T+1 settlement cycle, shares bought today are credited to your Demat account the next working day."
              ]
            }
          ],
          example: {
            title: "Simple Example in ₹",
            text: "Suppose you buy 10 shares of a company at ₹500 each (total ₹5,000). One year later the share trades at ₹580 and pays ₹15/share dividend. Your profit is ₹800 price gain + ₹150 dividend = ₹950 (19% return before charges)."
          },
          keyPoints: [
            "NSE and BSE are India's primary stock exchanges (9:15 AM – 3:30 PM IST).",
            "Shares are stored electronically in a Demat account (NSDL or CDSL).",
            "India follows T+1 settlement: shares and funds settle within 1 working day."
          ]
        },
        {
          id: "m1-l2",
          title: "NIFTY 50, SENSEX & SEBI Market Cap Rules",
          duration: "8 min",
          summary: "Read India's headline market indices and understand Large-Cap, Mid-Cap, and Small-Cap classification.",
          sections: [
            {
              heading: "What NIFTY 50 and SENSEX Tell You",
              paragraphs: [
                "Because thousands of companies are listed in India, indices track a representative basket to show overall market mood. The NIFTY 50 tracks 50 large, actively traded companies on the NSE, while the BSE SENSEX tracks 30 major companies on the BSE.",
                "Watching NIFTY 50 or sectoral indices like NIFTY Bank and NIFTY IT helps you tell whether a stock is moving because of company news or because the entire sector is up or down."
              ]
            },
            {
              heading: "Market Capitalisation & SEBI Size Categories",
              paragraphs: [
                "Market Cap = Share Price × Total Shares. A ₹200 stock is not automatically cheaper than a ₹2,000 stock—only Market Cap shows the company's total size.",
                "SEBI classifies listed Indian companies by full market-cap rank: Top 100 companies are Large-Cap (more stable, steady leaders), ranks 101–250 are Mid-Cap (higher growth, moderate swings), and rank 251 onward are Small-Cap (high growth potential but sharp ups and downs)."
              ]
            }
          ],
          example: {
            title: "Price vs. Market Cap",
            text: "Company A trades at ₹150 with 100 crore shares (Market Cap = ₹15,000 crore). Company B trades at ₹1,500 with 2 crore shares (Market Cap = ₹3,000 crore). Company A is five times larger even though its single share costs less."
          },
          keyPoints: [
            "NIFTY 50 (NSE) and SENSEX (BSE) are India's main market barometers.",
            "SEBI defines Large-Cap (Top 100), Mid-Cap (101–250), and Small-Cap (251+).",
            "Always judge size by Market Cap, never by single share price."
          ]
        },
        {
          id: "m1-l3",
          title: "Indian Order Types: CNC, MIS, Limit, SL & GTT",
          duration: "8 min",
          summary: "Choose the right order type on your Indian broker app to avoid bad fills and accidental intraday square-offs.",
          sections: [
            {
              heading: "CNC (Delivery) vs. MIS (Intraday)",
              paragraphs: [
                "When buying on an Indian broker platform, you choose a product type. CNC (Cash and Carry / Delivery) means you pay the full amount and hold shares in your Demat account for days or years. MIS (Margin Intraday Square-off) is only for same-day trades—if you do not close an MIS position before ~3:20 PM, the broker squares it off automatically.",
                "For beginners building long-term wealth, always select CNC (Delivery)."
              ]
            },
            {
              heading: "Market, Limit, Stop-Loss & GTT Orders",
              paragraphs: [
                "A Market Order buys or sells immediately at the best price available right now. A Limit Order lets you set the exact maximum price you want to pay (or minimum price to sell).",
                "An SL (Stop-Loss) order automatically triggers an exit if a stock falls to your safety level. A GTT (Good Till Triggered) order stays active for up to 1 year on Indian brokers until your target or stop-loss price is reached."
              ]
            }
          ],
          example: {
            title: "Practical Tip for New Users",
            text: "If a stock last traded at ₹1,000, placing a Buy Limit at ₹1,002 protects you from sudden price spikes while still giving your order room to fill."
          },
          keyPoints: [
            "Use CNC for long-term delivery investing; MIS is strictly intraday.",
            "Limit orders protect your buying price in volatile or low-volume stocks.",
            "GTT orders let you set automated buy targets or stop-losses for months."
          ]
        },
        {
          id: "m1-l4",
          title: "Bull Markets, Corrections & Indian Sector Cycles",
          duration: "7 min",
          summary: "Recognize normal 10% dips versus bear markets and how Indian sectors behave across economic cycles.",
          sections: [
            {
              heading: "Pullbacks, Corrections & Bear Markets",
              paragraphs: [
                "Stock prices never move in a straight line. A 5%–10% dip is a normal pullback. A 10%–20% drop from a peak is called a Correction, and a drop of 20% or more is a Bear Market.",
                "Even during India's strongest multi-year Bull Markets, 10%–15% corrections happen regularly. Expecting them in advance stops you from panicking and selling good businesses at low prices."
              ]
            },
            {
              heading: "Defensive vs. Cyclical Sectors in India",
              paragraphs: [
                "During strong economic expansion, Banking, Auto, Capital Goods, and Real Estate often lead gains. When interest rates rise or global growth slows, investors often prefer steady cash-flow sectors like FMCG (daily household goods), IT Services, and Pharma."
              ]
            }
          ],
          example: {
            title: "Keeping Perspective",
            text: "If your ₹1,00,000 portfolio drops to ₹90,000 during a 10% market correction, nothing is broken—that is standard equity behaviour over any 12-month window."
          },
          keyPoints: [
            "10%–19% drop = Correction; 20%+ drop = Bear Market.",
            "FMCG and Pharma tend to hold up steadier during economic slowdowns.",
            "Having a plan before a dip prevents emotional panic selling."
          ]
        }
      ]
    },
    {
      id: "mod-2",
      number: 2,
      level: "Intermediate",
      title: "Evaluating Indian Companies",
      description: "Read quarterly results (Sales, EBITDA, PAT), check promoter holding & debt, calculate P/E & ROCE, and model SIP compounding in ₹.",
      estimatedMinutes: 36,
      lessons: [
        {
          id: "m2-l1",
          title: "Reading Quarterly Results: Sales, EBITDA & PAT",
          duration: "8 min",
          summary: "Understand the headline numbers reported by Indian companies every quarter on NSE/BSE.",
          sections: [
            {
              heading: "From Revenue to Net Profit (PAT)",
              paragraphs: [
                "Every quarter (Q1–Q4), listed Indian companies publish financial results. Look first at Revenue (Sales): is the company selling more than the same quarter last year (YoY growth)?",
                "Subtracting operating costs gives EBITDA (Operating Profit), and Operating Profit Margin (OPM %) shows how much profit the business keeps from every ₹100 of sales. After deducting interest, depreciation, and taxes, you get PAT (Profit After Tax). Dividing PAT by total shares gives EPS (Earnings Per Share)."
              ]
            },
            {
              heading: "Check Margin Consistency, Not Just One Quarter",
              paragraphs: [
                "One bumper quarter can come from selling land or an accounting adjustment ('Other Income'). Always check whether core Operating Profit Margin is steady or improving over the past 3–5 years."
              ]
            }
          ],
          example: {
            title: "Reading a Result Snapshot",
            text: "If an Indian FMCG firm earns ₹2,000 crore in Sales and ₹400 crore in Operating Profit, its OPM is 20%. If PAT is ₹280 crore across 10 crore shares, its EPS is ₹28."
          },
          keyPoints: [
            "Compare quarterly results Year-on-Year (YoY) to adjust for seasonal festivals.",
            "Operating Profit Margin (OPM %) reflects core business pricing power.",
            "Watch out when PAT rises only because of one-time 'Other Income'."
          ]
        },
        {
          id: "m2-l2",
          title: "Balance Sheet, Debt & Promoter Holding Check",
          duration: "9 min",
          summary: "Spot financially safe Indian businesses by checking Debt-to-Equity, Free Cash Flow, and Promoter Pledge.",
          sections: [
            {
              heading: "Debt-to-Equity & Cash Flow",
              paragraphs: [
                "A company with heavy loans pays large interest bills every quarter. Outside banks and NBFCs (whose business is lending), a Debt-to-Equity ratio below 0.5–1.0 is generally comfortable.",
                "Also verify Cash Flow from Operations (CFO): real cash collected from customers should roughly match accounting profits over a 3–5 year stretch. Persistent profits with zero cash flow is a warning sign."
              ]
            },
            {
              heading: "Promoter Holding & Share Pledging",
              paragraphs: [
                "In India, founders and controlling families are listed as Promoters. Healthy promoter ownership (often 40%–75%) aligns founders with minority shareholders.",
                "Always check Promoter Pledge % on stock screeners: if promoters have pledged a large portion of their shares as loan collateral, a sharp price drop can trigger forced selling by lenders."
              ]
            }
          ],
          example: {
            title: "Quick Safety Screen",
            text: "Before buying any mid- or small-cap stock, run a 30-second check: Debt-to-Equity < 1, Promoter Pledge = 0% (or very low), and positive Operating Cash Flow over the last 3 years."
          },
          keyPoints: [
            "Lower Debt-to-Equity gives companies room to survive high interest rates.",
            "Check Promoter Holding and avoid high Promoter Pledge %.",
            "Positive Operating Cash Flow confirms accounting profits are real cash."
          ]
        },
        {
          id: "m2-l3",
          title: "Valuation Ratios: P/E, P/B, ROE & ROCE",
          duration: "10 min",
          summary: "Use valuation multiples and return ratios to judge whether a stock price in ₹ is reasonable or expensive.",
          sections: [
            {
              heading: "Price-to-Earnings (P/E) & Price-to-Book (P/B)",
              paragraphs: [
                "P/E Ratio = Share Price ÷ EPS. If a stock trades at ₹1,500 and earns ₹50 per share, its P/E is 30—meaning investors are paying ₹30 for every ₹1 of annual profit.",
                "For Banks and NBFCs, analysts prefer P/B (Price-to-Book) instead of P/E because loan books and net worth matter more than single-year earnings swings."
              ]
            },
            {
              heading: "ROE & ROCE (Quality of Business)",
              paragraphs: [
                "ROE (Return on Equity) shows profit earned on shareholders' money, while ROCE (Return on Capital Employed) shows profit earned on equity plus debt combined. In India, steady non-financial businesses with ROCE above 15%–20% tend to compound wealth reliably."
              ]
            }
          ],
          widget: "valuation",
          example: {
            title: "Compare Within the Same Industry",
            text: "Do not compare an IT company's P/E of 28 directly with a PSU utility's P/E of 12. Always compare a stock's P/E and ROCE against its direct sector peers and its own 5-year median."
          },
          keyPoints: [
            "P/E = Share Price ÷ EPS; compare against sector peers and growth rate.",
            "Use P/B and asset quality for Banks/NBFCs.",
            "Consistent ROCE > 15% signals efficient capital use."
          ]
        },
        {
          id: "m2-l4",
          title: "SIP, Dividends & Long-Term Compounding in ₹",
          duration: "9 min",
          summary: "See how regular monthly investing (SIP) compounds wealth over 10–25 years in Indian markets.",
          sections: [
            {
              heading: "Why Monthly SIP Works for Salaried Investors",
              paragraphs: [
                "A Systematic Investment Plan (SIP) puts a fixed rupee amount—such as ₹5,000 or ₹10,000 per month—into an index fund or diversified equity basket regardless of market ups and downs.",
                "When markets dip, your fixed ₹ buys more units; when markets rise, existing units gain value. This Rupee Cost Averaging removes the stress of guessing market tops and bottoms."
              ]
            },
            {
              heading: "Compounding Needs Time",
              paragraphs: [
                "In the first 5 years, most of your portfolio comes from your own deposits. Between years 10 and 20, investment returns begin outgrowing your monthly contributions."
              ]
            }
          ],
          widget: "compound",
          example: {
            title: "₹10,000 Monthly SIP Effect",
            text: "Investing ₹10,000/month for 20 years totals ₹24,00,000 out of pocket. At a 12% annual return, compounding grows it to roughly ₹99.9 lakh—over 4× your deposits."
          },
          keyPoints: [
            "SIP automates investing and averages your purchase cost over market cycles.",
            "Time in the market drives compounding far more than short-term timing.",
            "Use the calculator above to test different monthly ₹ amounts and horizons."
          ]
        }
      ]
    },
    {
      id: "mod-3",
      number: 3,
      level: "Intermediate",
      title: "Reading Stock Charts & Price Action",
      description: "Read candlesticks, spot support & resistance zones, use 50/200 DMA moving averages, and check volume & RSI.",
      estimatedMinutes: 32,
      lessons: [
        {
          id: "m3-l1",
          title: "Understanding Candlesticks (OHLC)",
          duration: "8 min",
          summary: "Decode Open, High, Low, and Close prices on any Indian stock chart.",
          sections: [
            {
              heading: "The Four Prices Inside One Candle",
              paragraphs: [
                "A candlestick shows four prices for a chosen period (such as 1 day or 15 minutes): Open, High, Low, and Close.",
                "The thick rectangle between Open and Close is the Body. A green candle means Close > Open (buyers won that session). A red candle means Close < Open (sellers pushed price down). Thin lines above and below are Wicks showing the highest and lowest prices touched."
              ]
            },
            {
              heading: "Reading Rejection & Indecision",
              paragraphs: [
                "A Hammer candle has a small body near the top and a long lower wick—showing sellers pushed the stock down during the day, but buyers stepped in strongly before the 3:30 PM close."
              ]
            }
          ],
          widget: "candlestick",
          example: {
            title: "Try the Candlestick Explorer",
            text: "Click 'Hammer' or adjust Open/Close values above to see how a single day's trading battle looks on a chart."
          },
          keyPoints: [
            "Green candle = Close higher than Open; Red candle = Close lower than Open.",
            "Long lower wicks near support show strong buying demand.",
            "Daily and weekly charts are much cleaner for beginners than 1-minute charts."
          ]
        },
        {
          id: "m3-l2",
          title: "Support, Resistance & Trend Direction",
          duration: "8 min",
          summary: "Identify price floors, ceilings, and uptrends before planning an entry.",
          sections: [
            {
              heading: "Support and Resistance Zones",
              paragraphs: [
                "Support is a price area where buyers repeatedly step in and stop a fall. Resistance is a ceiling area where sellers repeatedly book profits and stall rallies.",
                "Once a stock breaks cleanly above resistance and closes there, that old ceiling often acts as new Support on future dips."
              ]
            },
            {
              heading: "Higher Highs & Higher Lows",
              paragraphs: [
                "An Uptrend forms a staircase of Higher Highs and Higher Lows. A Downtrend forms Lower Highs and Lower Lows. Buying stocks already in a healthy uptrend is generally safer than trying to catch a falling knife."
              ]
            }
          ],
          example: {
            title: "Waiting for Confirmation",
            text: "If a stock failed three times around ₹1,200, wait for a strong daily close above ₹1,200 rather than guessing early."
          },
          keyPoints: [
            "Treat Support and Resistance as approximate zones, not exact ₹1 lines.",
            "Uptrend = Higher Highs + Higher Lows.",
            "Broken resistance often turns into future support."
          ]
        },
        {
          id: "m3-l3",
          title: "Moving Averages: 20, 50 & 200 DMA",
          duration: "8 min",
          summary: "Use Daily Moving Averages (DMA) to spot long-term trends cleanly.",
          sections: [
            {
              heading: "What 50 DMA and 200 DMA Mean",
              paragraphs: [
                "A 50-Day Moving Average (50 DMA) takes the average closing price of the past 50 trading sessions to smooth out daily noise. The 200 DMA tracks roughly one full trading year.",
                "Many Indian institutions check whether a stock is trading above its 200 DMA (long-term strength) or below it (long-term weakness). An EMA (Exponential Moving Average) reacts slightly faster because it weights recent days higher."
              ]
            },
            {
              heading: "Golden Cross & Limitations",
              paragraphs: [
                "When the 50 DMA crosses above the 200 DMA, chart readers call it a Golden Cross (positive trend shift). Remember that moving averages follow price—they confirm trends rather than predicting exact tops or bottoms."
              ]
            }
          ],
          example: {
            title: "Simple Trend Filter",
            text: "You can test the 5-period SMA toggle directly on the price chart inside the Practice (₹) tab to see how a moving average smooths zigzags."
          },
          keyPoints: [
            "Above 200 DMA usually signals a healthy long-term trend.",
            "EMA reacts faster than SMA to recent price moves.",
            "Moving averages lag during flat sideways markets."
          ]
        },
        {
          id: "m3-l4",
          title: "Volume & RSI Momentum Indicator",
          duration: "8 min",
          summary: "Confirm price breakouts with traded volume and avoid buying overstretched spikes with RSI.",
          sections: [
            {
              heading: "Why Volume Matters",
              paragraphs: [
                "Volume counts how many shares were traded in a session. A price breakout on 2× average volume shows strong participation from big buyers, whereas a breakout on tiny volume often fades."
              ]
            },
            {
              heading: "Using RSI (Relative Strength Index)",
              paragraphs: [
                "RSI moves on a 0–100 scale. Readings above 70 suggest a stock has rallied very fast and may pause or cool off (Overbought). Readings below 30 suggest heavy recent selling (Oversold).",
                "Do not buy blindly just because RSI is below 30—a weak stock can stay oversold while falling further. Always combine RSI with business quality and trend."
              ]
            }
          ],
          example: {
            title: "Breakout Checklist",
            text: "Price closes above 3-month resistance + Volume is noticeably above its 20-day average = healthier breakout signal."
          },
          keyPoints: [
            "High volume validates breakouts; low volume signals weak conviction.",
            "RSI > 70 = Overbought; RSI < 30 = Oversold.",
            "Never rely on a single indicator alone."
          ]
        }
      ]
    },
    {
      id: "mod-4",
      number: 4,
      level: "Advanced",
      title: "Risk Management & Investing Discipline",
      description: "Calculate safe share quantities in ₹, diversify across sectors, avoid common beginner traps, and understand Indian taxes & charges.",
      estimatedMinutes: 34,
      lessons: [
        {
          id: "m4-l1",
          title: "Position Sizing & Stop-Loss Planning in ₹",
          duration: "9 min",
          summary: "Decide exactly how many shares to buy so one wrong trade never hurts your capital.",
          sections: [
            {
              heading: "The 1%–2% Risk Rule",
              paragraphs: [
                "Experienced traders decide how much rupee loss they can tolerate before buying. Risking at most 1% of your capital on one trade means even 5 mistakes in a row only reduce your account by ~5%.",
                "Formula: Max Risk (₹) = Capital × Risk %. Share Quantity = Max Risk (₹) ÷ (Buy Price − Stop-Loss Price)."
              ]
            },
            {
              heading: "Why Drawdown Math Matters",
              paragraphs: [
                "If you lose 50% of ₹1,00,000 (down to ₹50,000), you now need a +100% gain just to get back to ₹1,00,000. Protecting your downside is far easier than recovering from a deep loss."
              ]
            }
          ],
          widget: "position",
          example: {
            title: "Sample Calculation",
            text: "Account = ₹1,00,000, Max Risk = 1% (₹1,000). Buy at ₹500, Stop-Loss at ₹475 (risk = ₹25/share). Safe quantity = ₹1,000 ÷ ₹25 = 40 shares (₹20,000 trade value)."
          },
          keyPoints: [
            "Calculate share quantity from your stop-loss distance, not guesswork.",
            "Aim for at least 1:2 Risk-to-Reward on active trades.",
            "A 50% loss requires a 100% gain just to break even."
          ]
        },
        {
          id: "m4-l2",
          title: "Diversification, Nifty ETFs & Rebalancing",
          duration: "8 min",
          summary: "Build a balanced Indian portfolio without over-concentrating in one stock or sector.",
          sections: [
            {
              heading: "Avoid Sector Concentration",
              paragraphs: [
                "Buying 6 different IT stocks or 5 PSU banks does not diversify your risk—they all react to the same sector news. Spread holdings across different industries (for example Banking, IT, Healthcare, FMCG, and Energy) or hold a low-cost Nifty 50 Index ETF / Mutual Fund as your core."
              ]
            },
            {
              heading: "Core-Satellite Portfolio & Rebalancing",
              paragraphs: [
                "Keep 70%–80% in steady broad index funds or established large-cap leaders (Core), and 20%–30% in researched individual picks (Satellite). Reviewing weights once or twice a year keeps one runaway winner or loser from skewing your risk."
              ]
            }
          ],
          example: {
            title: "Simple Starter Split",
            text: "For a ₹1,00,000 portfolio: ₹60,000–₹75,000 in a Nifty 50 / Nifty Next 50 index core, and ₹25,000–₹40,000 across 4–5 quality companies from different sectors."
          },
          keyPoints: [
            "True diversification spans unrelated industries, not just multiple tickers.",
            "Index ETFs (like Nifty 50 Bees) offer instant diversification in one unit.",
            "Keep 6 months of personal emergency savings in FD/liquid funds outside stocks."
          ]
        },
        {
          id: "m4-l3",
          title: "Beginner Traps: FOMO, Averaging Down & Stock Tips",
          duration: "8 min",
          summary: "Protect yourself from emotional decisions, pump-and-dump tips, and averaging into failing stocks.",
          sections: [
            {
              heading: "Loss Aversion & Averaging Down Blindly",
              paragraphs: [
                "New investors often sell winning stocks quickly at a tiny 5% profit while refusing to exit a losing stock that dropped 40%. Worse, 'averaging down' by pouring extra money into a broken business magnifies losses.",
                "Add to a dip only if the company's fundamentals (Sales, Profit, Cash Flow, Governance) remain intact—never just because the price looks lower."
              ]
            },
            {
              heading: "Ignore Unsolicited Tips",
              paragraphs: [
                "Avoid buying illiquid penny stocks promoted on Telegram, WhatsApp, or social media 'guaranteed return' groups. Always verify the company's financials and SEBI disclosures yourself."
              ]
            }
          ],
          example: {
            title: "Pre-Trade Question",
            text: "Before clicking Buy, write one sentence on why you are buying AND one condition that would prove you wrong."
          },
          keyPoints: [
            "Never blindly average down on a deteriorating business.",
            "Ignore unsolicited social media / messaging stock tips.",
            "Keep a simple written journal of every buy and sell decision."
          ]
        },
        {
          id: "m4-l4",
          title: "Indian Brokerage Charges, STT & Capital Gains Taxes",
          duration: "9 min",
          summary: "Understand statutory charges (STT, Stamp Duty, GST) and STCG/LTCG tax rules on Indian equity profits.",
          sections: [
            {
              heading: "Charges Beyond Brokerage",
              paragraphs: [
                "Even with zero-brokerage equity delivery on many Indian discount brokers, every trade includes statutory charges: STT (Securities Transaction Tax), Exchange Transaction Charges, SEBI Turnover Fee, Stamp Duty (on buys), DP charges (when selling from Demat), and 18% GST on brokerage/exchange fees.",
                "Frequent tiny intraday trades quietly eat into profits through charges and STT."
              ]
            },
            {
              heading: "Short-Term vs. Long-Term Capital Gains",
              paragraphs: [
                "In India, equity shares held for 12 months or less generate Short-Term Capital Gains (STCG) when sold at a profit, while shares held longer than 12 months qualify for Long-Term Capital Gains (LTCG) with an annual exemption threshold under prevailing Income Tax rules. Tax rates can change in Union Budgets, so check current Income Tax slabs or consult a CA before filing."
              ]
            }
          ],
          example: {
            title: "Why Holding Longer Helps",
            text: "Holding quality companies beyond 12 months avoids repeated DP/STT churn and qualifies gains for long-term tax treatment."
          },
          keyPoints: [
            "Check total breakeven including STT, DP charges, and GST before short-term trades.",
            "Holding period > 12 months distinguishes LTCG from STCG for listed Indian equities.",
            "Verify current Union Budget tax rates each financial year."
          ]
        }
      ]
    }
  ];

  const QUIZZES = [
    {
      id: "quiz-mod-1",
      moduleId: "mod-1",
      title: "Module 1 Quiz: Indian Market Basics",
      passScore: 70,
      questions: [
        {
          prompt: "Under India's T+1 settlement cycle, when are shares bought on Tuesday (non-holiday) credited to your Demat account?",
          options: [
            "Immediately at 3:30 PM on Tuesday",
            "On Wednesday (the next working day)",
            "After 7 working days",
            "Only at the end of the month"
          ],
          correctIndex: 1,
          explanation: "T+1 means Trade Day plus 1 working day—so Tuesday's delivery buy settles on Wednesday."
        },
        {
          prompt: "Which product code should a beginner choose on an Indian broker app to hold shares in their Demat account for months or years?",
          options: ["MIS (Margin Intraday Square-off)", "CNC (Cash and Carry / Delivery)", "BO (Bracket Intraday)", "CO (Cover Intraday)"],
          correctIndex: 1,
          explanation: "CNC is for equity delivery held in your Demat account; MIS positions are auto-squared off the same afternoon."
        },
        {
          prompt: "How does SEBI classify Large-Cap companies in India?",
          options: [
            "Any stock priced above ₹1,000 per share",
            "Top 100 listed companies ranked by full market capitalisation",
            "Only government-owned PSU companies",
            "Companies with at least 10% dividend yield"
          ],
          correctIndex: 1,
          explanation: "SEBI classifies Top 100 companies by market cap as Large-Cap, 101–250 as Mid-Cap, and 251 onward as Small-Cap."
        },
        {
          prompt: "Which Indian regulator oversees NSE, BSE, brokers, and Demat depositories?",
          options: ["TRAI", "SEBI", "FSSAI", "IRDAI"],
          correctIndex: 1,
          explanation: "SEBI (Securities and Exchange Board of India) regulates India's capital markets."
        },
        {
          prompt: "NIFTY 50 falls 12% from its recent high over six weeks. What is this drop called?",
          options: ["A Market Correction", "An IPO Allotment", "A T+1 Settlement", "A Dividend Payout"],
          correctIndex: 0,
          explanation: "A 10%–19.9% decline from a recent high is classified as a Correction; 20%+ is a Bear Market."
        }
      ]
    },
    {
      id: "quiz-mod-2",
      moduleId: "mod-2",
      title: "Module 2 Quiz: Company Fundamentals",
      passScore: 70,
      questions: [
        {
          prompt: "An Indian company's share price is ₹1,200 and its EPS is ₹40. What is its P/E ratio?",
          options: ["20x", "30x", "40x", "12x"],
          correctIndex: 1,
          explanation: "P/E = Share Price ÷ EPS = ₹1,200 ÷ ₹40 = 30x."
        },
        {
          prompt: "Why should investors check Promoter Pledge % before buying an Indian stock?",
          options: [
            "High pledged shares can trigger forced lender selling if the stock price drops",
            "Pledged shares earn double dividends",
            "It guarantees the company is debt-free",
            "SEBI bans companies with zero pledge"
          ],
          correctIndex: 0,
          explanation: "If promoters pledge shares for loans and price falls, lenders can dump those shares on the market."
        },
        {
          prompt: "Which valuation ratio is generally preferred when comparing Indian Banks and NBFCs?",
          options: ["Price-to-Book (P/B)", "Inventory Turnover", "Gross Factory Margin", "Promoter Age"],
          correctIndex: 0,
          explanation: "Banks earn money from their balance sheet (loan book and net worth), making Price-to-Book (P/B) central."
        },
        {
          prompt: "What does PAT stand for in Indian quarterly financial statements?",
          options: [
            "Price After Trade",
            "Profit After Tax (Net Profit)",
            "Promoter Allocation Total",
            "Pre-Audit Turnover"
          ],
          correctIndex: 1,
          explanation: "PAT is Profit After Tax—the final bottom-line net profit left for shareholders."
        },
        {
          prompt: "How does a monthly ₹ SIP help a beginner investor?",
          options: [
            "It guarantees fixed 20% returns every year",
            "It averages your purchase price across market ups and downs (Rupee Cost Averaging)",
            "It avoids all capital gains tax",
            "It converts delivery shares into intraday MIS"
          ],
          correctIndex: 1,
          explanation: "SIP buys more units when prices dip and fewer when prices surge, smoothing your average cost."
        }
      ]
    },
    {
      id: "quiz-mod-3",
      moduleId: "mod-3",
      title: "Module 3 Quiz: Charts & Price Action",
      passScore: 70,
      questions: [
        {
          prompt: "A stock opens at ₹450 and closes at ₹472 at 3:30 PM on the NSE. What colour is that daily candlestick?",
          options: ["Green (Bullish)", "Red (Bearish)", "Always blank", "Yellow"],
          correctIndex: 0,
          explanation: "When Close (₹472) > Open (₹450), the candle body is green (bullish)."
        },
        {
          prompt: "What does a long lower wick on a Hammer candlestick near support suggest?",
          options: [
            "Buyers rejected lower prices and pushed the stock back up before close",
            "The exchange closed early",
            "Zero shares were traded",
            "The company declared a stock split"
          ],
          correctIndex: 0,
          explanation: "A long lower wick means sellers pushed price down intraday, but buyers absorbed supply and lifted it back."
        },
        {
          prompt: "Which moving average is most widely watched in India to gauge a stock's 1-year long-term trend?",
          options: ["5 DMA", "200 DMA", "2-minute EMA", "10-tick average"],
          correctIndex: 1,
          explanation: "There are roughly 250 trading days in a year, making the 200-Day Moving Average (200 DMA) the classic long-term trend benchmark."
        },
        {
          prompt: "A stock breaks above a 6-month resistance level on 2.5× its normal daily volume. What does high volume indicate?",
          options: [
            "Strong buying participation confirming the breakout",
            "A guaranteed 100% rally with zero risk",
            "Nobody is interested in the stock",
            "It must be an MIS square-off"
          ],
          correctIndex: 0,
          explanation: "Above-average volume shows broad buyer conviction behind the breakout."
        },
        {
          prompt: "An RSI reading above 70 generally warns that:",
          options: [
            "The stock has rallied sharply and may be short-term overbought",
            "The stock has zero debt",
            "The market is closed for a holiday",
            "Promoters bought 100% of shares"
          ],
          correctIndex: 0,
          explanation: "RSI > 70 indicates stretched short-term upward momentum (overbought zone)."
        }
      ]
    },
    {
      id: "quiz-mod-4",
      moduleId: "mod-4",
      title: "Module 4 Quiz: Risk & Discipline",
      passScore: 70,
      questions: [
        {
          prompt: "You have ₹1,00,000 capital and follow a 1% max risk rule (₹1,000). You buy a stock at ₹400 with a stop-loss at ₹380. How many shares should you buy?",
          options: ["250 shares", "50 shares", "100 shares", "20 shares"],
          correctIndex: 1,
          explanation: "Risk per share = ₹400 − ₹380 = ₹20. Quantity = ₹1,000 ÷ ₹20 = 50 shares."
        },
        {
          prompt: "If a ₹1,00,000 portfolio drops 50% to ₹50,000, what percentage gain is needed just to recover to ₹1,00,000?",
          options: ["50%", "75%", "100%", "125%"],
          correctIndex: 2,
          explanation: "Growing ₹50,000 back to ₹1,00,000 adds ₹50,000 on a ₹50,000 base—a +100% gain."
        },
        {
          prompt: "Holding 5 different PSU bank stocks and nothing else is an example of:",
          options: [
            "Sector concentration risk",
            "Full cross-sector diversification",
            "Zero market risk",
            "Index arbitrage"
          ],
          correctIndex: 0,
          explanation: "Stocks in the same sector move together on RBI policy and banking news."
        },
        {
          prompt: "Why should beginners avoid blindly 'averaging down' into a falling stock?",
          options: [
            "Adding money to a broken business increases your loss if the business keeps deteriorating",
            "SEBI charges a ₹10,000 fine for averaging",
            "Demat accounts only allow one buy per stock",
            "It turns LTCG into STT"
          ],
          correctIndex: 0,
          explanation: "Only add to dips when your fundamental thesis is intact—never just because the price is lower."
        },
        {
          prompt: "In India, holding listed equity delivery shares for more than 12 months generally classifies profits as:",
          options: [
            "Long-Term Capital Gains (LTCG)",
            "Intraday MIS Profit",
            "Promoter Pledge",
            "Stamp Duty Refund"
          ],
          correctIndex: 0,
          explanation: "For listed Indian equities, >12 months holding period qualifies gains under LTCG."
        }
      ]
    }
  ];

  const GLOSSARY = [
    { term: "SEBI", category: "Basics", def: "Securities and Exchange Board of India—the statutory regulator overseeing Indian stock exchanges, brokers, and investor protection." },
    { term: "NSE & BSE", category: "Basics", def: "National Stock Exchange and Bombay Stock Exchange—India's two primary equity trading exchanges (9:15 AM – 3:30 PM IST)." },
    { term: "Demat Account", category: "Basics", def: "Dematerialised account (held with NSDL or CDSL) that stores your shares electronically." },
    { term: "NIFTY 50 & SENSEX", category: "Basics", def: "India's flagship benchmark indices tracking 50 major NSE stocks (NIFTY 50) and 30 major BSE stocks (SENSEX)." },
    { term: "T+1 Settlement", category: "Basics", def: "Indian settlement cycle where shares and funds settle one working day after the trade date." },
    { term: "CNC vs MIS", category: "Basics", def: "CNC (Delivery) holds shares in Demat across days; MIS (Intraday) squares off before market close the same day." },
    { term: "GTT Order", category: "Basics", def: "Good Till Triggered—an automated order valid up to 1 year on Indian brokers that triggers at your chosen ₹ price." },
    { term: "Market Capitalisation", category: "Basics", def: "Total company value: Current Share Price × Total Shares. Used by SEBI to classify Large, Mid, and Small-Cap." },
    { term: "PAT (Profit After Tax)", category: "Fundamentals", def: "Final net profit earned by a company after paying operating costs, interest, depreciation, and taxes." },
    { term: "P/E Ratio", category: "Fundamentals", def: "Share Price divided by Earnings Per Share (EPS), showing how many ₹ investors pay for ₹1 of annual profit." },
    { term: "ROCE", category: "Fundamentals", def: "Return on Capital Employed—measures how efficiently a company generates operating profit from total equity + debt." },
    { term: "Promoter Holding & Pledge", category: "Fundamentals", def: "Percentage of shares owned by founders, and whether any of those shares are pledged as loan collateral." },
    { term: "SIP (Systematic Investment Plan)", category: "Fundamentals", def: "Investing a fixed ₹ amount at regular intervals (e.g., monthly) to average purchase cost over cycles." },
    { term: "Candlestick (OHLC)", category: "Charts", def: "A price bar displaying Open, High, Low, and Close prices for a timeframe; green if Close > Open, red if Close < Open." },
    { term: "Support & Resistance", category: "Charts", def: "Price zones where buying demand halts declines (Support) or selling supply stalls rallies (Resistance)." },
    { term: "200 DMA", category: "Charts", def: "200-Day Moving Average—widely used indicator to check whether a stock is in a long-term uptrend or downtrend." },
    { term: "RSI", category: "Charts", def: "Relative Strength Index (0–100)—momentum gauge where >70 suggests overbought and <30 suggests oversold." },
    { term: "Stop-Loss", category: "Risk", def: "A pre-planned exit price to limit losses if a stock moves against your view." },
    { term: "Position Sizing", category: "Risk", def: "Choosing share quantity based on max rupee risk (e.g. 1% of capital) divided by entry-to-stop distance." },
    { term: "STT & Capital Gains", category: "Risk", def: "Securities Transaction Tax paid on trades, plus STCG (≤12 months) or LTCG (>12 months) tax on Indian equity profits." }
  ];

  // Representative Indian equities for virtual ₹1,00,000 practice trading
  const SIM_STOCKS = [
    {
      symbol: "TCS",
      name: "Tata Consultancy Services",
      sector: "IT Services",
      price: 3840.00,
      pe: 29.5,
      roce: 64.2,
      history: [3710, 3735, 3722, 3760, 3748, 3785, 3802, 3790, 3815, 3828, 3810, 3832, 3840]
    },
    {
      symbol: "HDFCBANK",
      name: "HDFC Bank Ltd",
      sector: "Banking",
      price: 1685.00,
      pe: 18.9,
      roce: 7.8,
      history: [1612, 1625, 1618, 1635, 1648, 1640, 1656, 1665, 1658, 1672, 1679, 1674, 1685]
    },
    {
      symbol: "RELIANCE",
      name: "Reliance Industries",
      sector: "Energy & Retail",
      price: 1295.00,
      pe: 26.1,
      roce: 10.4,
      history: [1240, 1252, 1246, 1265, 1272, 1261, 1278, 1284, 1275, 1289, 1292, 1287, 1295]
    },
    {
      symbol: "INFY",
      name: "Infosys Ltd",
      sector: "IT Services",
      price: 1860.00,
      pe: 27.4,
      roce: 39.5,
      history: [1780, 1795, 1810, 1802, 1825, 1818, 1835, 1842, 1830, 1848, 1855, 1851, 1860]
    },
    {
      symbol: "SUNPHARMA",
      name: "Sun Pharmaceutical",
      sector: "Healthcare",
      price: 1790.00,
      pe: 36.2,
      roce: 18.6,
      history: [1715, 1728, 1742, 1735, 1750, 1762, 1755, 1770, 1765, 1778, 1784, 1781, 1790]
    },
    {
      symbol: "NIFTYBEES",
      name: "Nifty 50 Index ETF",
      sector: "Broad Market ETF",
      price: 268.50,
      pe: 22.3,
      roce: 16.0,
      history: [260.2, 261.5, 261.0, 262.8, 263.6, 263.1, 264.9, 265.7, 265.2, 266.8, 267.4, 267.9, 268.5]
    }
  ];

  StockPath.DATA = {
    MODULES,
    QUIZZES,
    GLOSSARY,
    SIM_STOCKS
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = StockPath.DATA;
  }
})(typeof window !== "undefined" ? window : globalThis);
