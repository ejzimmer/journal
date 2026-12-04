import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { JumpersTab } from '../jumpers/JumpersTab';

export function PatternsRoute() {
  const { patternId } = useParams();

  useEffect(() => {
    if (patternId) window.scrollTo({ top: 0 });
  }, [patternId]);

  return <JumpersTab key={patternId} openedPatternId={patternId} />;
}
