"use client";

import { useId } from "react";
import { colorFor, scenes } from "@/config/studio";
import type { StudioSelection } from "@/lib/project";

export function StudioScene({ selection }: { selection: StudioSelection }) {
  const id = useId();
  const paint = (surface: string) => colorFor(selection.surfaces[surface]);
  const url = (name: string) => `url(#${id}-${name})`;
  const sheen = ({ Matte: 0.02, Eggshell: 0.17, Satin: 0.32, "Semi-gloss": 0.62, "Smooth satin": 0.21, "Epoxy flake": 0.16, "High gloss": 0.7 })[selection.finish] ?? 0.1;
  const lighting = (path: string, opacity = 1) => <path d={path} fill={url("light")} opacity={opacity} pointerEvents="none"/>;
  const shine = (path: string) => <path d={path} fill={url("sheen")} opacity={sheen} pointerEvents="none"/>;
  const room = "M0 0H730V353H0Z";
  const rightWall = "M730 0H900V429L730 353Z";
  const floor = "M0 353H730L900 429V520H0Z";

  return <svg className="scene-image" viewBox="0 0 900 520" role="img" aria-label={`${scenes[selection.scene].name} illustration. ${Object.entries(selection.surfaces).map(([key, value]) => `${key} ${value}`).join(", ")}. ${selection.finish} finish.`}>
    <defs>
      <linearGradient id={`${id}-light`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff9e5" stopOpacity=".46"/><stop offset=".46" stopColor="#fff" stopOpacity=".03"/><stop offset="1" stopColor="#142132" stopOpacity=".36"/></linearGradient>
      <linearGradient id={`${id}-sheen`} x1="0" y1="1" x2="1" y2="0"><stop offset=".23" stopColor="#fff" stopOpacity="0"/><stop offset=".47" stopColor="#fff" stopOpacity=".06"/><stop offset=".59" stopColor="#fff" stopOpacity=".63"/><stop offset=".82" stopColor="#fff" stopOpacity=".02"/></linearGradient>
      <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#82705b"/><stop offset="1" stopColor="#bba184"/></linearGradient>
      <linearGradient id={`${id}-fabric`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f1e9d9"/><stop offset="1" stopColor="#bbae9a"/></linearGradient>
      <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#e5e9df"/><stop offset="1" stopColor="#a9b5a1"/></linearGradient>
      <pattern id={`${id}-flake`} width="35" height="29" patternUnits="userSpaceOnUse"><path d="m3 7 4-2 3 3-4 1Zm19 9 2-4 4 5-2 2ZM8 26l3-4 2 3-3 2Z" fill="#f0ede1" opacity=".78"/><path d="m25 4 3 1-2 3-3-2ZM4 15l5 1-2 3H3Zm13 8 4 1-3 3Z" fill="#202b30" opacity=".75"/></pattern>
      <filter id={`${id}-blur`}><feGaussianBlur stdDeviation="9"/></filter>
    </defs>
    {selection.scene === "living-room" && <>
      <path d={room} fill={paint("Walls")}/>{lighting(room)}{shine(room)}
      <path d={rightWall} fill={paint("Accent wall")}/>{lighting(rightWall, .65)}{shine(rightWall)}
      <path d={floor} fill={url("wood")}/>
      <path d="M0 398H827M0 457H900M150 520 335 353m172 167 43-167m204 167-120-167" stroke="#554637" strokeOpacity=".32" strokeWidth="2"/>
      <path d="M0 350H730L900 426V440L730 365H0Z" fill={paint("Trim")}/>
      <path d="M88 60H314V348H88Z" fill={paint("Trim")} stroke="#26313a" strokeOpacity=".2" strokeWidth="3"/>
      <path d="M99 73H303V337H99Z" fill={url("glass")}/>
      <path d="M99 226Q145 193 176 251Q218 158 263 203Q302 169 303 205V337H99Z" fill="#82917b" opacity=".8"/>
      <path d="M168 73v264M236 73v264M99 182h204" stroke={paint("Trim")} strokeWidth="8"/>
      <path d="M134 74 116 336h35l28-262Z" fill="#fff" opacity=".32"/>
      <path d="M383 70h156v116H383z" fill="#584b3a"/><path d="M390 77h142v102H390z" fill="#ede9df"/>
      <path d="M408 158q42-63 104-66v71H408Z" fill="#637b79"/><path d="M420 158q34-48 92-49v54h-92Z" fill="#b9a58e"/>
      <ellipse cx="492" cy="428" rx="300" ry="65" fill="#33291e" opacity=".21" filter={url("blur")}/>
      <path d="M241 408h423l115 94H119Z" fill="#d9c9aa"/><path d="M246 419h411l94 70H148Z" fill="none" stroke="#a99674" strokeWidth="2"/>
      <path d="M295 375v21m344-21v21" stroke="#3e3128" strokeWidth="10"/>
      <rect x="270" y="231" width="392" height="132" rx="25" fill={url("fabric")} stroke="#a79b8a"/>
      <rect x="292" y="244" width="169" height="93" rx="18" fill="#e9dfce"/><rect x="466" y="244" width="169" height="93" rx="18" fill="#e5dac8"/>
      <rect x="246" y="300" width="437" height="82" rx="19" fill={url("fabric")} stroke="#a79b8a"/>
      <path d="M267 320h398M460 322v48" stroke="#a1998c" strokeOpacity=".8"/>
      <path d="M287 263q6-11 18-9l53 10q8 2 7 13l-6 42-72-6Z" fill="#778376"/><path d="m596 257 47 15-6 50-58-13Z" fill="#ad795a"/>
      <path d="m413 445-13 30m164-34 14 31" stroke="#4d3628" strokeWidth="8"/>
      <ellipse cx="490" cy="439" rx="112" ry="25" fill="#634a36"/><ellipse cx="490" cy="434" rx="112" ry="24" fill="#8c6d50"/>
      <ellipse cx="520" cy="431" rx="22" ry="7" fill="#c3ac83"/><path d="M506 428h29l-5-22h-19z" fill="#d8bd91"/>
      <path d="M752 358Q779 306 782 213m-8 99q-9-47-39-69m42 51q31-37 45-69" fill="none" stroke="#4b5b40" strokeWidth="4"/>
      <path d="M780 218q-37-27-26-52 38 13 26 52Zm-47 25q-34 5-44-16 29-16 44 16Zm87-9q-1-36 24-43 13 25-24 43Z" fill="#697b56"/>
      <path d="m724 346 16 61h43l15-61z" fill="#ab816b"/>
    </>}
    {selection.scene === "kitchen" && <>
      <path d={room} fill={paint("Walls")}/>{lighting(room)}
      <path d={rightWall} fill={paint("Walls")}/><path d={rightWall} fill="#273442" opacity=".24"/>
      <path d={floor} fill={url("wood")}/>
      <path d="M0 409h856M0 457h900M228 520l93-166m258 166-18-166" stroke="#51463a" strokeOpacity=".33" strokeWidth="2"/>
      <path d="M95 51h157v153H95z" fill="#f6f0e4"/><path d="M105 61h137v133H105z" fill={url("glass")}/><path d="M171 61v133m-66-67h137" stroke="#f4f0e6" strokeWidth="7"/>
      <path d="M64 200H712V253H64Z" fill="#e5ded2"/><path d="M64 217h648m-648 17h648" stroke="#c4bcb0"/>
      <path d="M63 247H715V368H63Z" fill={paint("Cabinets")}/>{lighting("M63 247H715V368H63Z")}
      <path d="M289 49h414v135H289z" fill={paint("Cabinets")}/>{lighting("M289 49h414v135H289z")}{shine("M289 49h414v135H289z")}
      {[295, 396, 497, 598].map((x) => <g key={x}><rect x={x} y="54" width="99" height="125" fill="none" stroke="#171e25" strokeOpacity=".5"/><rect x={x + 10} y="64" width="79" height="105" fill="none" stroke="#171e25" strokeOpacity=".36" strokeWidth="3"/><path d={`M${x + 83} 137v16`} stroke="#e4c291" strokeWidth="4" strokeLinecap="round"/></g>)}
      {[70, 197, 324, 451, 578].map((x) => <g key={x}><rect x={x} y="256" width="126" height="105" fill="none" stroke="#19242e" strokeOpacity=".57"/><rect x={x + 12} y="265" width="102" height="87" fill="none" stroke="#19242e" strokeOpacity=".35" strokeWidth="3"/><path d={`M${x + 52} 273h21`} stroke="#e1bc88" strokeWidth="4" strokeLinecap="round"/></g>)}
      <path d="M60 238h660v15H60z" fill="#f1eae0"/><path d="M124 238h76" stroke="#748184" strokeWidth="4"/><path d="M176 237v-21a12 12 0 0 0-24 0v4" stroke="#8d7760" strokeWidth="5" fill="none"/>
      <ellipse cx="477" cy="462" rx="310" ry="34" fill="#392b20" opacity=".32" filter={url("blur")}/>
      <path d="M277 345h440v112H277z" fill={paint("Cabinets")} stroke="#17232b" strokeOpacity=".3"/>{lighting("M277 345h440v112H277z")}{shine("M277 345h440v112H277z")}
      <path d="M717 345l92-41v107l-92 46z" fill={paint("Cabinets")}/><path d="M717 345l92-41v107l-92 46z" fill="#1d242a" opacity=".23"/>
      {[295, 430, 565].map((x) => <g key={x}><rect x={x} y="356" width="127" height="89" fill="none" stroke="#17232b" strokeOpacity=".53"/><rect x={x + 8} y="364" width="111" height="72" fill="none" stroke="#17232b" strokeOpacity=".33" strokeWidth="3"/><path d={`M${x + 51} 375h25`} stroke="#e4c291" strokeWidth="4" strokeLinecap="round"/></g>)}
      <path d="M265 334h454l95-43H353Z" fill="#f2ece1"/><path d="M265 334h454l95-43v13l-95 43H265Z" fill="#d3c9b9"/>
      <path d="M448 306q47-13 89-1-12 21-46 21t-43-20" fill="#bc9161"/><ellipse cx="492" cy="305" rx="44" ry="6" fill="#a57e57"/>
      <path d="M374 0v82m141-82v82" stroke="#61564c" strokeWidth="3"/><path d="M346 104q0-24 28-24t28 24Zm141 0q0-24 28-24t28 24Z" fill="#c19d6e" stroke="#957045"/>
    </>}
    {selection.scene === "garage" && <>
      <path d="M0 0H710V319H0Z" fill="#dedbd1"/>{lighting("M0 0H710V319H0Z")}
      <path d="M710 0h190v406l-190-87Z" fill="#afafa9"/>
      <path d="M0 319H710L900 406V520H0Z" fill={paint("Floor")}/>
      {selection.finish === "Epoxy flake" && <path d="M0 319H710L900 406V520H0Z" fill={url("flake")} opacity=".7"/>}
      {lighting("M0 319H710L900 406V520H0Z")}{shine("M0 319H710L900 406V520H0Z")}
      <path d="M0 316h710l190 87v13l-190-89H0Z" fill="#555c5a"/>
      <path d="M87 59h475v260H87Z" fill="#a4a6a1"/>
      <path d="M100 72h447v246H100Z" fill="#d5d6d0"/>
      {[84, 126, 178, 225, 272].map((y) => <path key={y} d={`M100 ${y}h447`} stroke="#969c97" strokeWidth="2"/>)}
      {[111, 220, 329, 438].map((x) => <g key={x}><rect x={x} y="91" width="96" height="27" rx="4" fill="#899d9f"/><rect x={x + 4} y="94" width="87" height="19" rx="2" fill={url("glass")}/></g>)}
      <path d="M607 101h57v113h-57z" fill="#c3c4bf"/><path d="M616 111h39v94h-39z" fill="#e4e2d9"/>
      <path d="M746 127 866 170v82l-120-52Z" fill="#7f7768"/>
      <path d="M751 132l113 42m-113-26 113 44m-113-28 113 45m-113-28 113 47" stroke="#b4a38d" strokeDasharray="2 7" strokeWidth="3"/>
      <path d="M734 243l127 56v87l-127-60Z" fill="#414b51"/><path d="M725 236l135 56 18-10-133-54Z" fill="#a08364"/>
      <path d="M734 250l127 55m-127-36 127 55m-127-37 127 55m-127-36 127 55" stroke="#252e37" strokeWidth="2"/>
      <path d="M835 315l11 5m-11 13 11 5m-11 15 11 5" stroke="#b5bdbb" strokeWidth="3"/>
      <path d="M167 35h314" stroke="#fbf6e8" strokeWidth="9" strokeLinecap="round"/>
      <path d="M52 521 204 322m494 198L555 322" stroke="#1b282d" strokeOpacity=".22" strokeWidth="2"/>
    </>}
  </svg>;
}
