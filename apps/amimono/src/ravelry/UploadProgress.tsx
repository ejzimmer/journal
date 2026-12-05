import { BallIcon } from '../details/icons/BallIcon';
import { YARN_COLOURS } from '../yarnBowl/utils';
import './UploadProgress.css';

const BALL_COLOURS = [
  YARN_COLOURS['sock yarn'],
  YARN_COLOURS.cotton,
  YARN_COLOURS.wool,
  YARN_COLOURS.acrylic,
];

export function UploadProgress() {
  return (
    <div className="upload-progress" role="status">
      <div className="upload-progress-balls">
        {BALL_COLOURS.map((colour) => (
          <BallIcon key={colour} colour={colour} />
        ))}
      </div>
      Uploading to Ravelry…
    </div>
  );
}
