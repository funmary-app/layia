declare module '*.layia' {
  const building: import('layia').Building
  export default building
}

declare module '*.layia?svg' {
  const drawings: import('layia').Drawing[]
  export default drawings
}
