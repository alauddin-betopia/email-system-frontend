// "use client";
// import React, { forwardRef, useEffect, useState } from 'react';
// // eslint-disable-next-line @typescript-eslint/no-explicit-any
// const JoditWrapper = forwardRef((props: any, ref: any) => {
//     // eslint-disable-next-line @typescript-eslint/no-explicit-any
//     const [JoditEditor, setJoditEditor] = useState<any>(null);

//     useEffect(() => {
//         // Only require on the client side
//         const Jodit = require('jodit-react').default;
//         setJoditEditor(() => Jodit);
//     }, []);

//     if (!JoditEditor) return <div className="h-[400px] bg-gray-50 animate-pulse border rounded-md" />;

//     return (
//         <JoditEditor
//             ref={ref} // THIS IS CRITICAL
//             value={props.value}
//             config={props.config}
//             onBlur={props.onBlur}
//         />
//     );
// });

// JoditWrapper.displayName = 'JoditWrapper';
// export default JoditWrapper;

"use client";

import React, { forwardRef, useMemo } from 'react';
import dynamic from 'next/dynamic';

// We use dynamic import with ssr: false to completely bypass 
// the server-side CSS parsing that crashes the build.
const JoditEditor = dynamic(() => import('jodit-react'), {
    ssr: false,
    loading: () => <div className="h-[400px] bg-gray-50 animate-pulse border rounded-md" />
});

interface JoditWrapperProps {
    value: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    config?: any;
    onBlur?: (value: string) => void;
    onChange?: (value: string) => void;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const JoditWrapper = forwardRef<any, JoditWrapperProps>((props, ref) => {
    const config = useMemo(() => ({
        readonly: false,
        placeholder: 'Start typing...',
        height: 400,
        ...props.config
    }), [props.config]);

    return (
        <div className="jodit-editor-container" style={{ color: '#000' }}>
            <JoditEditor
                // We pass the ref through to the dynamic component
                {...{ref}} 
                value={props.value}
                config={config}
                onBlur={props.onBlur}
                onChange={props.onChange}
            />
        </div>
    );
});

JoditWrapper.displayName = 'JoditWrapper';
export default JoditWrapper;