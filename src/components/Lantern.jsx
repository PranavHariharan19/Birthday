import './Lantern.css';

export function Lantern({ lantern }) {
  const style = {
    left: `${lantern.xPercent}%`,
    '--lantern-sway': `${lantern.swayPx}px`,
    '--lantern-duration': `${lantern.durationSec}s`,
    '--lantern-scale': lantern.scale,
    '--lantern-static-top': `${lantern.staticTopPercent}%`,
  };

  return (
    <div className="wish-lantern" style={style} aria-hidden="true">
      <div className="wish-lantern-inner">
        <p className="wish-lantern-text">{lantern.text}</p>
        <span className="wish-lantern-flame" />
        <span className="wish-lantern-rim" />
      </div>
    </div>
  );
}
