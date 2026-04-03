import  { type PropsWithChildren } from 'react';


export default function ErrorMessages({children}: PropsWithChildren) {
  return (
    <div className="p-4 bg-red-100 text-red-700 rounded-md">
        {children}
    </div>
  )
}
