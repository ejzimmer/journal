import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { PatternsTab } from '../patterns/PatternsTab';

export function PatternsRoute() {
  const { patternId } = useParams();

  useEffect(() => {
    if (patternId) window.scrollTo({ top: 0 });
  }, [patternId]);

  return <PatternsTab key={patternId} openedPatternId={patternId} />;
}
