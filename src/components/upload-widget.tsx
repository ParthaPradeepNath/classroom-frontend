// import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from '@/constants';
// import { UploadWidgetValue } from '@/types';
// import { UploadCloud } from 'lucide-react';
// import { useEffect, useRef, useState } from 'react'

// const UploadWidget = ({ value = null, onChange, disabled = false }) => {
//   // we will use this to persist the widget across renders
//   const widgetRef = useRef<CloudinaryWidget | null>(null);

//   // also need another ref, so that we can avoid stale closures
//   const onChangeRef = useRef(onChange)

//   const [preview, setPreview] = useState<UploadWidgetValue | null>(value)
//   // const [deleteToken, setDeleteToken] = useState<string | null>(null) -> used for client side deletion of the uploaded image
//   // const [isRemoving, setIsRemoving] = useState(false)

//   useEffect(() => {
//     setPreview(value);
//   }, [value])
  
//   useEffect(() => {
//     onChangeRef.current = onChange; // always keep the latest parameter right here
//   }, [onChange])
  
//   useEffect(() => {
//     if(typeof window === 'undefined' ) return;

//     // we exit if cloudinary is not loaded or a widget already exists
//     const initializeWidget = () => {
//       if(!window.cloudinary || widgetRef.current) return false;

//       // now we can create a new instance of the widget
//       widgetRef.current = window.cloudinary.createUploadWidget({
//         cloudName: CLOUDINARY_CLOUD_NAME,
//         uploadPreset: CLOUDINARY_UPLOAD_PRESET,
//         multiple: false,
//         folder: 'uploads',
//         maxFileSize: 5 * 1024 * 1024, // 5MB in bytes
//         clientAllowedFormats: ['png', 'jpg', 'jpeg', 'webp']
//       }, (error, result) => {
//         if (!error && result.event === 'success') {
//           const payload: UploadWidgetValue = {
//             url: result.info.secure_url,
//             publicId: result.info.public_id,
//           }

//           setPreview(payload)

//           // setDeleteToken(result.info.delete_token ?? null)
//           onChangeRef.current?.(payload)
//         }
//       })
//       return true;
//     }

//     // calling and existing from the fn if something went wrong (false)
//     if (initializeWidget()) return;
      
//     // if true we proceed
//     const intervalId = window.setInterval(() => {
//       if (initializeWidget()) {
//         window.clearInterval(intervalId);
//       }
//     }, 500)

//     // component unmount we clean it up
//     return () => window.clearInterval(intervalId);
    
//   }, [])

//   const openWidget = () => {
//     if (!disabled) widgetRef.current?.open();
//   }

//   return (
//     <div className='space-y-2'>
//       {preview ? (
//         <div className='upload-preview'>
//           <img src={preview.url} alt="Uploaded file" />
//         </div>
//       ): <div className='upload-dropzone' role='button' tabIndex={0} onClick={openWidget} onKeyDown={(event) => {
//         if (event.key === 'Enter') {
//           event.preventDefault();
//           openWidget();
//         }
//       }}>
//         <div className='upload-prompt'>
//           <UploadCloud className='icon'/>
//           <div>
//             <p>Click to upload photo</p>
//             <p>PNG, JPG up to 5MB</p>
//           </div>
//         </div>
//         </div>}
//     </div>
//   )
// }

// export default UploadWidget


import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from '@/constants';
import { UploadWidgetProps, UploadWidgetValue } from '@/types';
import { UploadCloud } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const UploadWidget = ({
  value = null,
  onChange,
  disabled = false,
}: UploadWidgetProps) => {
  const widgetRef = useRef<CloudinaryWidget | null>(null);
  const onChangeRef = useRef<typeof onChange>(onChange);

  const [preview, setPreview] = useState<UploadWidgetValue | null>(value);

  useEffect(() => {
    setPreview(value ?? null);
  }, [value]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const initializeWidget = () => {
      if (!window.cloudinary || widgetRef.current) return false;

      widgetRef.current = window.cloudinary.createUploadWidget(
        {
          cloudName: CLOUDINARY_CLOUD_NAME,
          uploadPreset: CLOUDINARY_UPLOAD_PRESET,
          multiple: false,
          folder: 'uploads',
          maxFileSize: 5 * 1024 * 1024,
          clientAllowedFormats: ['png', 'jpg', 'jpeg', 'webp'],
        },
        (error, result) => {
          if (!error && result.event === 'success') {
            const payload: UploadWidgetValue = {
              url: result.info.secure_url,
              publicId: result.info.public_id,
            };

            setPreview(payload);
            onChangeRef.current?.(payload);
          }
        }
      );

      return true;
    };

    if (initializeWidget()) return;

    const intervalId = window.setInterval(() => {
      if (initializeWidget()) {
        window.clearInterval(intervalId);
      }
    }, 500);

    return () => window.clearInterval(intervalId);
  }, []);

  const openWidget = () => {
    if (!disabled) widgetRef.current?.open();
  };

  return (
    <div className="space-y-2">
      {preview ? (
        <div className="upload-preview">
          <img src={preview.url} alt="Uploaded file" />
        </div>
      ) : (
        <div
          className="upload-dropzone"
          role="button"
          tabIndex={0}
          onClick={openWidget}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              openWidget();
            }
          }}
        >
          <div className="upload-prompt">
            <UploadCloud className="icon" />
            <div>
              <p>Click to upload photo</p>
              <p>PNG, JPG up to 5MB</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadWidget;