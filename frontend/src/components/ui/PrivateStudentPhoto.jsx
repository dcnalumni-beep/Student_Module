import React, { useEffect, useState } from 'react';
import { User } from 'lucide-react';
import { dcnApi } from '../../services/dcnApi';
import { cn } from '../../utils/cn';

/**
 * Secure Private Student / Parent Photograph Loader.
 * Fetches image bytes using the in-memory Authorization Bearer token via Axios
 * and renders a local Blob URL (revoked cleanly on unmount). Never puts JWTs in URLs.
 */
export function PrivateStudentPhoto({
  studentId,
  photoRole = 'student',
  hasPhoto = false,
  alt = 'Photograph',
  className = '',
  fallbackLabel = 'No photo',
}) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [status, setStatus] = useState(hasPhoto ? 'loading' : 'empty');

  useEffect(() => {
    let active = true;
    let objectUrl = null;

    if (!studentId || !hasPhoto) {
      setBlobUrl(null);
      setStatus('empty');
      return () => {};
    }

    setStatus('loading');
    dcnApi
      .fetchPrivatePhotoBlobUrl(studentId, photoRole)
      .then((url) => {
        if (!active) {
          URL.revokeObjectURL(url);
          return;
        }
        objectUrl = url;
        setBlobUrl(url);
        setStatus('ready');
      })
      .catch((err) => {
        if (!active) return;
        const code = err?.response?.status;
        setStatus(code === 403 ? 'restricted' : 'empty');
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [studentId, photoRole, hasPhoto]);

  if (status === 'ready' && blobUrl) {
    return (
      <img
        src={blobUrl}
        alt={alt}
        className={cn('object-cover rounded-lg border border-slate-200 dark:border-slate-700', className)}
      />
    );
  }

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-400 text-[10px] text-center p-1',
        className
      )}
    >
      <User className="w-5 h-5 mb-0.5 opacity-60" />
      <span>{status === 'restricted' ? 'Restricted' : status === 'loading' ? 'Loading...' : fallbackLabel}</span>
    </div>
  );
}

export default PrivateStudentPhoto;
