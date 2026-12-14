import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Ekalabya Meher — Full-Stack Developer & Cloud Engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: '#0B0B0F',
          color: '#F2F2F5',
          position: 'relative',
          fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-120px',
            right: '-80px',
            width: '520px',
            height: '520px',
            borderRadius: '999px',
            background: 'radial-gradient(circle, rgba(45,212,191,0.28) 0%, transparent 70%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '-140px',
            left: '-80px',
            width: '520px',
            height: '520px',
            borderRadius: '999px',
            background: 'radial-gradient(circle, rgba(139,92,246,0.28) 0%, transparent 70%)',
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            zIndex: 1,
          }}
        >
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#14141B',
              border: '2px solid #2DD4BF',
              fontWeight: 800,
              fontSize: '20px',
              color: '#F2F2F5',
            }}
          >
            EM
          </div>
          <span
            style={{
              fontSize: '20px',
              color: '#9A9AAB',
              fontWeight: 600,
            }}
          >
            ekalabya.dev
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            zIndex: 1,
            maxWidth: '940px',
          }}
        >
          <span
            style={{
              fontSize: '22px',
              fontWeight: 600,
              color: '#2DD4BF',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            Portfolio &amp; Engineering
          </span>
          <h1
            style={{
              fontSize: '72px',
              fontWeight: 800,
              lineHeight: 1.04,
              margin: 0,
              letterSpacing: '-0.03em',
            }}
          >
            Ekalabya Meher
          </h1>
          <p
            style={{
              fontSize: '30px',
              lineHeight: 1.35,
              margin: 0,
              color: '#9A9AAB',
            }}
          >
            Full-Stack Developer | Python &amp; Cloud Technologies | MCA Candidate
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            zIndex: 1,
          }}
        >
          {['Next.js', 'Python & AWS', 'Agentic AI Hackathon 2025 Winner'].map((tag) => (
            <span
              key={tag}
              style={{
                padding: '10px 20px',
                borderRadius: '999px',
                background: '#14141B',
                border: '1px solid rgba(255,255,255,0.14)',
                fontSize: '18px',
                color: '#F2F2F5',
                fontWeight: 600,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    ),
    size
  );
}
