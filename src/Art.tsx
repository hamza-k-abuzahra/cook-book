import type { ReactNode } from 'react'
import type { Action, Category, Picture, Recipe } from './recipes.ts'

/* Every drawing lives in a 200x200 box. Shapes: "s <hue>" is a filled shape, "l" is a line.
   Hues and outlines are set in art.css; "k-*" classes are the moving parts. */

const flame = (x: number, y: number, k = 1, delay = 0) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <g className="k-flame" style={{ animationDelay: `${delay}s` }}>
      <path className="s org" d="M0 0C-16 0 -18 -16 -8 -26C-6 -20 -2 -22 0 -36C10 -28 18 -14 12 -5C9 0 5 0 0 0Z" />
      <path className="s yel nl" d="M0 -2C-7 -3 -7 -10 -1 -17C5 -11 7 -4 0 -2Z" />
    </g>
  </g>
)
const steam = (x: number, y: number, delay = 0) => (
  <path className="l k-steam" style={{ animationDelay: `${delay}s` }} d={`M${x} ${y}q-9 -9 0 -18t0 -18`} />
)

const mirrored = (half: ReactNode) => <>{half}<g transform="translate(200 0) scale(-1 1)">{half}</g></>

const drumstick = (
  <>
    <path className="s wht" d="M82 104L98 120L66 152C68 168 50 172 44 160C30 156 36 138 50 138Z" />
    <path className="s org" d="M84 116C60 84 84 34 126 36C168 38 178 84 152 110C134 128 106 134 84 116Z" />
    <path className="l" d="M128 54C142 56 151 66 151 80" />
  </>
)
const steak = (
  <>
    <path className="s wht" d="M30 108C22 58 74 30 118 38C170 46 188 94 170 130C154 162 118 148 98 158C64 174 36 148 30 108Z" />
    <path className="s red" d="M46 106C40 72 80 50 114 56C154 62 168 94 154 120C142 142 114 132 92 140C66 150 50 134 46 106Z" />
    <circle className="s wht" cx="84" cy="94" r="12" />
    <path className="l" d="M116 82C128 84 136 92 138 102" />
  </>
)

const ART: Record<Action | Exclude<Picture, 'auto'>, ReactNode> = {
  slice: (
    <>
      <rect className="s brn" x="6" y="62" width="188" height="108" rx="20" />
      <circle className="s drk" cx="26" cy="82" r="6" />
      <path className="s grn" d="M44 118C26 90 14 98 24 114C8 112 8 128 24 126C14 142 30 144 44 118Z" />
      <path className="s org" d="M50 96C34 96 32 142 50 142L118 132V106Z" />
      <path className="l" d="M60 106v10M80 124v9" />
      {[2, 1, 0].map((n) => (
        <g key={n} className={`k-coin k-coin${n}`}>
          <circle className="s org" cx={146 + n * 27} cy="119" r="13" />
          <circle className="s yel nl" cx={146 + n * 27} cy="119" r="5" />
        </g>
      ))}
      <g className="k-knife">
        <path className="s gry" d="M130 6C112 24 106 52 106 82V122H130Z" />
        <path className="l" d="M122 40V108" />
        <rect className="s drk" x="107" y="120" width="25" height="66" rx="10" />
        <circle className="s gry" cx="119.500" cy="138" r="3.500" />
        <circle className="s gry" cx="119.500" cy="164" r="3.500" />
      </g>
    </>
  ),
  wash: (
    <>
      <path className="s gry" d="M20 34H48V24H112Q138 24 138 50V66H112V54Q112 48 106 48H48V70H20Z" />
      <rect className="s red" x="66" y="8" width="34" height="12" rx="6" />
      <rect className="s gry" x="77" y="16" width="12" height="12" />
      <path className="s blu" d="M114 66H136V120H114Z" />
      <path className="l k-flow" d="M121 68V116M130 68V116" />
      <path className="s blu" d="M20 150H190C186 184 164 192 140 192H70C46 192 24 184 20 150Z" />
      <g className="k-wobble">
        <circle className="s red" cx="124" cy="138" r="32" />
        <path className="s grn" d="M124 108C112 98 104 104 108 112C98 116 108 124 118 116C126 128 136 122 130 114C146 118 148 106 134 106C138 96 126 96 124 108Z" />
        <path className="l" d="M144 128Q148 138 143 148" />
      </g>
      <path className="s wht" d="M12 146H198Q194 164 180 162Q170 174 156 163Q144 174 130 163Q116 174 104 163Q90 174 78 163Q64 174 52 163Q40 172 30 162Q14 164 12 146Z" />
      <circle className="s blu k-splash" style={{ '--dx': '-26px' } as object} cx="92" cy="112" r="6" />
      <circle className="s blu k-splash" style={{ '--dx': '24px', animationDelay: '.35s' } as object} cx="158" cy="112" r="6" />
    </>
  ),
  mix: (
    <>
      <ellipse className="s drk" cx="100" cy="98" rx="78" ry="22" />
      <ellipse className="s yel" cx="100" cy="103" rx="66" ry="15" />
      <path className="l k-swirl" d="M58 103q20 -9 42 0t42 0" />
      <g className="k-whisk">
        <ellipse className="l" cx="100" cy="84" rx="22" ry="32" />
        <ellipse className="l" cx="100" cy="84" rx="9" ry="32" />
        <rect className="s red" x="92" y="2" width="16" height="54" rx="8" />
      </g>
      <path className="s blu" d="M22 98C40 128 160 128 178 98C180 150 142 184 100 184C58 184 20 150 22 98Z" />
      <path className="l" d="M44 140C52 156 64 164 78 168" />
    </>
  ),
  season: (
    <>
      <ellipse className="s wht" cx="96" cy="164" rx="88" ry="26" />
      <g transform="translate(34 78) scale(.62)">{steak}</g>
      {[60, 78, 94, 70, 86].map((x, i) => (
        <circle key={i} className="s drk k-grain" style={{ animationDelay: `${i * -0.17}s` }} cx={x} cy={88 + (i % 2) * 8} r="4" />
      ))}
      <g className="k-shake">
        <g transform="rotate(-128 128 46)">
          <path className="s blu" d="M106 34H150L158 92Q158 100 150 100H106Q98 100 98 92Z" />
          <path className="s gry" d="M106 36C106 2 150 2 150 36Z" />
          <circle className="s drk nl" cx="118" cy="22" r="3" />
          <circle className="s drk nl" cx="128" cy="18" r="3" />
          <circle className="s drk nl" cx="138" cy="22" r="3" />
          <path className="l" d="M136 58Q120 54 120 64Q122 70 130 72Q138 76 134 82Q126 86 118 80" />
        </g>
      </g>
    </>
  ),
  pour: (
    <>
      <path className="s org k-stream" d="M66 62C52 66 52 80 52 100V150H66V100C66 84 68 78 76 74Z" />
      <path className="s wht" d="M8 116H112V170Q112 190 92 190H28Q8 190 8 170Z" />
      <path className="s org k-fill" d="M16 140Q38 132 60 140T104 140V168Q104 182 90 182H30Q16 182 16 168Z" />
      <path className="l" d="M92 126V150" />
      <g className="k-tilt">
        <g transform="rotate(-52 126 62)">
          <path className="s pnk" d="M92 26H158V96Q158 110 144 110H106Q92 110 92 96V46L76 26Z" />
          <path className="l" d="M158 44Q188 44 184 68Q180 92 158 90" />
          <path className="l" d="M140 50h-14M140 66h-22M140 82h-14" />
        </g>
      </g>
    </>
  ),
  knead: (
    <>
      <path className="s blu" d="M10 40H190V178H10Z" />
      <circle className="s wht nl" cx="30" cy="60" r="4" />
      <circle className="s wht nl" cx="172" cy="158" r="5" />
      <circle className="s wht nl" cx="164" cy="58" r="3" />
      <path className="s wht k-dough" d="M100 58C146 54 172 82 168 112C166 148 136 164 98 162C58 162 32 142 32 108C32 74 62 58 100 58Z" />
      <path className="l" d="M64 88Q72 78 86 78M118 142Q134 140 142 128" />
      <g className="k-roll">
        <g transform="rotate(-14 100 108)">
          <rect className="s red" x="-12" y="100" width="224" height="16" rx="8" />
          <rect className="s brn" x="18" y="91" width="164" height="34" rx="9" />
          <path className="l" d="M34 102H112M126 102H142" />
        </g>
      </g>
    </>
  ),
  boil: (
    <>
      {flame(66, 198, 0.9)}
      {flame(100, 198, 1.05, -0.25)}
      {flame(134, 198, 0.9, -0.4)}
      {steam(44, 58)}
      {steam(158, 58, -0.9)}
      <g className="k-lid">
        <path className="s yel" d="M42 76Q100 30 158 76Z" />
        <circle className="s drk" cx="100" cy="44" r="9" />
        <path className="l" d="M66 66Q76 58 90 56" />
      </g>
      {[58, 88, 114, 142].map((x, i) => (
        <circle key={x} className="s wht k-bubble" style={{ animationDelay: `${i * -0.42}s` }} cx={x} cy="76" r={i % 2 ? 9 : 7} />
      ))}
      <rect className="s drk" x="12" y="92" width="176" height="16" rx="8" />
      <path className="s red" d="M34 82H166V138Q166 164 140 164H60Q34 164 34 138Z" />
      <rect className="s red" x="28" y="74" width="144" height="16" rx="8" />
      <path className="l" d="M50 108V134Q50 146 60 148" />
    </>
  ),
  fry: (
    <>
      {flame(56, 198, 0.8)}
      {flame(88, 198, 1, -0.3)}
      {flame(120, 198, 0.8, -0.45)}
      <g className="k-toss" style={{ animationDelay: '-.08s' }}>
        <path className="s grn" d="M36 116C32 92 58 88 62 106C64 120 44 128 36 116Z" />
      </g>
      <g className="k-toss k-high">
        <circle className="s red" cx="86" cy="104" r="17" />
        <circle className="s yel nl" cx="86" cy="104" r="7" />
      </g>
      <g className="k-toss" style={{ animationDelay: '.06s' }}>
        <path className="s yel" d="M110 94L136 100L130 122L106 116Z" />
      </g>
      <g className="k-pan">
        <path className="s brn" d="M146 118L192 98Q200 96 200 104Q200 110 194 112L150 134Z" />
        <path className="s drk" d="M12 114H160Q156 156 128 156H44Q16 156 12 114Z" />
        <path className="l lite" d="M34 128Q38 142 52 144" />
      </g>
    </>
  ),
  bake: (
    <>
      <path className="s drk" d="M34 176H58V192H34ZM142 176H166V192H142Z" />
      <rect className="s pnk" x="16" y="12" width="168" height="170" rx="20" />
      <path className="l" d="M18 54H182" />
      <circle className="s wht" cx="44" cy="33" r="10" />
      <circle className="s wht" cx="74" cy="33" r="10" />
      <path className="l k-knob" d="M74 33V26" />
      <path className="l" d="M44 33V26" />
      <rect className="s drk" x="106" y="24" width="60" height="18" rx="6" />
      <rect className="s wht" x="46" y="64" width="108" height="10" rx="5" />
      <rect className="s drk" x="34" y="84" width="132" height="82" rx="14" />
      <rect className="s yel nl k-glow" x="42" y="92" width="116" height="66" rx="8" />
      <path className="s org k-rise" d="M58 146C48 146 46 124 60 120C64 100 136 100 140 120C154 124 152 146 142 146Z" />
      <path className="l" d="M40 148H160" />
    </>
  ),
  grill: (
    <>
      <path className="l" d="M62 150L44 196M138 150L156 196" />
      {flame(50, 108, 1.3)}
      {flame(100, 112, 1.2, -0.2)}
      {flame(150, 108, 1.3, -0.45)}
      {steam(24, 78)}
      {steam(176, 78, -0.8)}
      <g className="k-flip">
        <g transform="translate(46 26) scale(.54)">{steak}</g>
      </g>
      <path className="s red" d="M16 108H184C182 146 146 164 100 164C54 164 18 146 16 108Z" />
      <rect className="s gry" x="8" y="98" width="184" height="13" rx="6.500" />
      <path className="l" d="M40 126C46 138 56 146 70 150" />
      <circle className="s drk" cx="100" cy="136" r="8" />
    </>
  ),
  rest: (
    <g className="k-ring">
      <path className="s red" d="M100 40C160 22 192 62 186 112C180 164 146 188 100 188C54 188 20 164 14 112C8 62 40 22 100 40Z" />
      <path className="s grn" d="M100 42C84 22 58 26 66 38C48 42 60 56 78 50C82 64 98 62 100 52C104 64 120 62 122 50C140 56 152 42 134 38C142 24 116 22 104 36L112 10L98 8Z" />
      <circle className="s wht" cx="100" cy="116" r="52" />
      <path className="l" d="M100 72v8M100 152v8M56 116h8M136 116h8" />
      <g className="k-hand">
        <path className="s drk" d="M95 120L100 80L105 120Z" />
      </g>
      <circle className="s yel" cx="100" cy="116" r="8" />
    </g>
  ),
  serve: (
    <>
      <g transform="translate(46 62) scale(.52)">{drumstick}</g>
      <path className="s grn" d="M112 140C108 118 128 110 146 118C150 134 134 146 112 140Z" />
      {steam(80, 62)}
      {steam(120, 58, -0.8)}
      <g className="k-lift">
        <path className="s blu" d="M26 146C26 40 174 40 174 146Z" />
        <circle className="s yel" cx="100" cy="58" r="11" />
        <path className="l" d="M48 124C50 104 62 90 78 84" />
      </g>
      <rect className="s gry" x="8" y="144" width="184" height="16" rx="8" />
      <path className="s drk" d="M56 160H144L132 176H68Z" />
      {[[22, 60], [178, 48], [170, 96]].map(([x, y], i) => (
        <path key={x} className="s yel k-twinkle" style={{ animationDelay: `${i * -0.5}s` }} d={`M${x} ${y - 14}l4 10l10 4l-10 4l-4 10l-4 -10l-10 -4l10 -4Z`} />
      ))}
    </>
  ),

  chicken: drumstick,
  beef: steak,
  lamb: (
    <>
      <path className="s wht" d="M108 92C126 74 142 48 158 26C168 14 190 22 184 38C178 66 156 100 132 124Z" />
      <path className="s wht" d="M22 124C18 82 56 62 94 72C136 82 150 118 136 146C122 178 82 186 54 176C32 168 24 146 22 124Z" />
      <path className="s pnk" d="M40 124C38 96 66 82 92 90C120 98 130 120 120 140C110 162 82 168 62 160C46 154 40 142 40 124Z" />
      <path className="l" d="M62 118Q72 104 88 108M84 142Q98 142 104 130" />
    </>
  ),
  fish: (
    <>
      <path className="s org" d="M82 66Q104 34 126 70ZM88 138Q104 162 120 136Z" />
      <path className="s blu" d="M134 100L184 62Q170 100 184 138Z" />
      <path className="s blu" d="M14 104C42 52 112 50 152 100C112 154 42 154 14 104Z" />
      <path className="l" d="M66 74Q82 102 66 132M94 92q8 8 0 16M114 88q8 10 0 22" />
      <circle className="s wht" cx="44" cy="94" r="9" />
      <circle className="s drk nl" cx="43" cy="94" r="4" />
    </>
  ),
  veggie: (
    <>
      <path className="s yel" d="M80 104H122L114 172Q100 182 88 172Z" />
      <circle className="s grn" cx="60" cy="96" r="32" />
      <circle className="s grn" cx="140" cy="96" r="32" />
      <circle className="s grn" cx="100" cy="60" r="40" />
      <circle className="s grn" cx="100" cy="104" r="26" />
      <path className="l" d="M82 46Q90 36 104 36M42 90Q46 80 56 78M130 82Q140 76 150 84" />
    </>
  ),
  rice: (
    <>
      <path className="s wht" d="M32 104C36 34 164 34 168 104Z" />
      <path className="l" d="M70 72l8 -6M98 60l9 3M124 76l8 5M88 86l9 -2M56 92l6 -5M142 94l7 2" />
      <path className="s red" d="M22 100H178C176 148 142 172 100 172C58 172 24 148 22 100Z" />
      <path className="l" d="M46 122C52 138 62 146 74 150" />
    </>
  ),
  pasta: (
    <>
      <path className="s yel" d="M30 106C22 76 48 66 58 70C66 44 100 40 110 56C136 44 158 64 150 82C172 84 176 100 168 108Z" />
      <path className="l" d="M52 98C50 80 76 76 78 94M78 74C90 58 112 68 104 86C98 98 84 92 90 82M122 98C116 78 146 74 148 96M118 70Q132 62 138 74" />
      <path className="s grn" d="M96 52C92 34 110 26 124 32C124 48 112 58 96 52Z" />
      <path className="s blu" d="M18 102H182C180 144 146 168 100 168C54 168 20 144 18 102Z" />
      <path className="l" d="M42 124C48 138 58 146 70 150" />
    </>
  ),
  bread: (
    <>
      <path className="s brn" d="M24 82C20 34 180 34 176 82C176 98 164 104 164 104V152Q164 164 152 164H48Q36 164 36 152V104C36 104 24 98 24 82Z" />
      <path className="s yel" d="M42 82C40 54 160 54 158 82C158 92 146 96 146 96V140Q146 146 140 146H60Q54 146 54 140V96C54 96 42 92 42 82Z" />
      <path className="l" d="M80 84l6 6M112 78l7 4M94 116l7 5M122 118l6 -5M72 124l6 -3" />
    </>
  ),
  potato: (
    <>
      {[[46, 44, -8], [68, 26, -3], [90, 36, 2], [112, 22, 0], [132, 40, 8]].map(([x, y, r]) => (
        <rect key={x} className="s yel" x={x} y={y} width="21" height="100" rx="4" transform={`rotate(${r} ${x} 140)`} />
      ))}
      <path className="s red" d="M34 86Q100 122 166 86L152 174Q100 184 48 174Z" />
      <circle className="s wht" cx="100" cy="142" r="18" />
    </>
  ),
  none: (
    <>
      <path className="s grn" d="M100 176C70 170 60 154 62 142C40 138 36 114 48 104C34 84 50 62 68 62C70 38 92 26 104 24C122 28 138 44 136 64C156 66 168 88 154 106C166 122 156 142 140 144C138 162 120 174 100 176Z" />
      <path className="l" d="M100 170V56M100 140L74 120M100 140L128 120M100 104L78 84M100 104L122 84" />
    </>
  ),

  pancakes: (
    <>
      <rect className="s org" x="24" y="142" width="152" height="32" rx="16" />
      <rect className="s org" x="32" y="114" width="144" height="32" rx="16" />
      <rect className="s org" x="24" y="86" width="150" height="32" rx="16" />
      <ellipse className="s yel" cx="99" cy="84" rx="74" ry="24" />
      <path className="s brn" d="M48 80C58 62 142 60 152 80C160 92 150 100 144 98V122C144 134 128 134 128 122V104C116 108 104 108 94 106V142C94 154 76 154 76 142V102C58 100 42 92 48 80Z" />
      <path className="s wht" d="M80 60L112 52L122 72L90 80Z" />
      <circle className="s red" cx="64" cy="58" r="13" />
    </>
  ),
  burger: (
    <>
      <path className="s org" d="M24 140H176C180 166 164 180 146 180H54C36 180 20 166 24 140Z" />
      <rect className="s brn" x="16" y="116" width="168" height="30" rx="15" />
      <path className="s yel" d="M34 104H166L136 136L104 110L72 134Z" />
      <path className="s grn" d="M14 90H186C192 110 174 118 162 106C152 122 134 120 126 106C116 122 98 122 90 106C80 122 60 120 54 106C40 120 8 112 14 90Z" />
      <path className="s org" d="M20 92C20 14 180 14 180 92Z" />
      <path className="l" d="M66 56l8 -4M98 44h8M130 56l7 4M84 72h7M116 70l7 3" />
    </>
  ),
  pizza: (
    <>
      <path className="s yel" d="M30 62Q100 26 170 62L104 190Q98 194 94 186Z" />
      <circle className="s red" cx="78" cy="86" r="15" />
      <circle className="s red" cx="124" cy="92" r="15" />
      <circle className="s red" cx="98" cy="134" r="14" />
      <path className="s org" d="M16 60C56 8 144 8 184 60C190 76 174 88 162 78C124 50 76 50 38 78C26 88 10 76 16 60Z" />
      <path className="l" d="M98 78l5 9M112 118l9 -3M80 112l5 7" />
    </>
  ),
  salad: (
    <>
      <path className="s grn" d="M26 108C8 74 40 48 60 60C66 28 104 24 114 48C136 28 170 46 162 72C190 72 190 100 176 110Z" />
      <path className="l" d="M52 74Q66 80 70 96M150 66Q138 78 138 94" />
      <circle className="s yel" cx="104" cy="70" r="17" />
      <circle className="s red" cx="76" cy="88" r="17" />
      <circle className="s red" cx="134" cy="88" r="15" />
      <path className="s blu" d="M14 102H186C184 152 150 182 100 182C50 182 16 152 14 102Z" />
      <path className="l" d="M38 126C44 142 54 152 68 158" />
    </>
  ),
  wrap: (
    <g transform="rotate(20 100 100)">
      <path className="s grn" d="M58 72C42 50 60 30 76 42C80 16 110 16 114 36C130 22 154 42 142 72Z" />
      <circle className="s red" cx="84" cy="54" r="14" />
      <circle className="s brn" cx="116" cy="56" r="14" />
      <path className="s yel" d="M54 64Q100 86 146 64L138 188Q100 200 62 188Z" />
      <path className="s red" d="M58 118L142 136L138 188Q100 200 62 188Z" />
      <path className="l" d="M72 88l9 4M116 98l9 -2M92 108l8 3" />
    </g>
  ),
  skewers: (
    <g transform="rotate(32 100 100)">
      {[-38, 38].map((x) => (
        <g key={x} transform={`translate(${x} ${x / 5})`}>
          <rect className="s gry" x="95" y="-2" width="10" height="204" rx="5" />
          <rect className="s brn" x="72" y="24" width="56" height="38" rx="13" />
          <rect className="s grn" x="76" y="62" width="48" height="19" rx="8" />
          <rect className="s brn" x="72" y="81" width="56" height="38" rx="13" />
          <rect className="s red" x="76" y="119" width="48" height="19" rx="8" />
          <rect className="s brn" x="72" y="138" width="56" height="34" rx="13" />
        </g>
      ))}
    </g>
  ),
  stew: (
    <>
      {steam(70, 54)}
      {steam(102, 46, -0.6)}
      {steam(134, 54, -1.1)}
      <rect className="s drk" x="0" y="98" width="200" height="20" rx="10" />
      <ellipse className="s red" cx="100" cy="86" rx="82" ry="27" />
      <ellipse className="s brn" cx="100" cy="88" rx="67" ry="18" />
      <circle className="s org nl" cx="72" cy="86" r="9" />
      <circle className="s yel nl" cx="102" cy="93" r="9" />
      <circle className="s grn nl" cx="128" cy="85" r="8" />
      <path className="s red" d="M18 88C36 120 164 120 182 88V138C182 168 162 182 136 182H64C38 182 18 168 18 138Z" />
      <path className="l" d="M36 126V140Q36 158 54 162" />
    </>
  ),
  cake: (
    <>
      <path className="s brn" d="M14 92H186V176H14Z" />
      <path className="s wht" d="M14 132H186V148H14Z" />
      <path className="s pnk" d="M14 94L118 44Q180 54 186 94Z" />
      <path className="s pnk" d="M14 92H186V108C182 124 166 122 164 110C158 126 140 124 138 110C130 128 110 126 108 110C102 124 86 124 82 110C76 126 58 124 54 110C48 124 16 124 14 108Z" />
      <circle className="s red" cx="122" cy="44" r="17" />
      <path className="l" d="M126 28Q130 16 142 14" />
    </>
  ),
  cookies: (
    <>
      <circle className="s org" cx="130" cy="72" r="54" />
      <circle className="s drk" cx="148" cy="54" r="8" />
      <circle className="s drk" cx="116" cy="42" r="7" />
      <circle className="s drk" cx="160" cy="88" r="7" />
      <path className="s org" d="M76 66C94 62 108 68 118 76C112 90 124 102 136 98C140 112 136 128 132 140C120 172 90 186 62 178C28 170 10 142 16 112C22 86 46 68 76 66Z" />
      <circle className="s drk" cx="58" cy="102" r="9" />
      <circle className="s drk" cx="94" cy="118" r="9" />
      <circle className="s drk" cx="52" cy="142" r="8" />
      <circle className="s drk" cx="88" cy="154" r="8" />
      <path className="l" d="M76 86l7 3M66 124l7 -3" />
    </>
  ),
  icecream: (
    <>
      <path className="s org" d="M54 102H146L102 196Q99 199 96 194Z" />
      <path className="l" d="M74 108L114 164M100 108L126 142M126 108L86 164M100 108L74 142" />
      <circle className="s pnk" cx="70" cy="82" r="34" />
      <circle className="s blu" cx="130" cy="82" r="34" />
      <circle className="s wht" cx="100" cy="50" r="36" />
      <circle className="s red" cx="102" cy="10" r="12" />
      <path className="l" d="M80 42Q86 30 98 28" />
    </>
  ),
  coffee: (
    <>
      {steam(62, 54)}
      {steam(90, 46, -0.6)}
      {steam(118, 54, -1.1)}
      <path className="s red" d="M146 92C198 84 198 156 140 154V136C170 136 170 106 146 110Z" />
      <path className="s red" d="M26 80H154V132C154 168 130 182 90 182C50 182 26 168 26 132Z" />
      <ellipse className="s wht" cx="90" cy="80" rx="64" ry="18" />
      <ellipse className="s brn" cx="90" cy="81" rx="50" ry="11" />
      <path className="l" d="M44 116V132Q44 152 60 160" />
    </>
  ),
  smoothie: (
    <>
      <rect className="s blu" x="106" y="-10" width="12" height="90" rx="5" transform="rotate(16 112 70)" />
      <path className="s red" d="M136 40C150 20 182 32 178 56C174 76 150 88 140 84C128 78 126 56 136 40Z" />
      <path className="s grn" d="M140 34C146 18 164 14 178 24C176 38 160 46 140 34Z" />
      <path className="s wht" d="M46 60C38 36 62 24 76 34C86 14 114 18 120 36C140 30 156 44 148 62Z" />
      <path className="s pnk" d="M48 56H146L132 188H62Z" />
      <path className="l" d="M66 78L74 146M52 92Q74 104 98 92T142 92" />
    </>
  ),

  egg: (
    <>
      <path className="s wht" d="M100 28C142 12 180 48 174 88C194 114 178 158 138 160C116 190 64 186 48 158C14 150 8 102 32 82C32 46 66 18 100 28Z" />
      <circle className="s yel" cx="98" cy="98" r="36" />
      <path className="l" d="M80 90Q86 78 98 76" />
    </>
  ),
  soup: (
    <>
      {steam(68, 60)}
      {steam(100, 50, -0.6)}
      {steam(132, 60, -1.1)}
      <ellipse className="s wht" cx="100" cy="94" rx="86" ry="24" />
      <ellipse className="s org" cx="100" cy="97" rx="70" ry="16" />
      <circle className="s grn nl" cx="78" cy="95" r="6" />
      <circle className="s yel nl" cx="102" cy="101" r="5" />
      <circle className="s grn nl" cx="126" cy="94" r="6" />
      <path className="s blu" d="M14 96C36 126 164 126 186 96C188 152 148 184 100 184C52 184 12 152 14 96Z" />
      <path className="l" d="M38 136C46 152 58 162 74 168" />
    </>
  ),
  popcorn: (
    <>
      {[[54, 66, 21, 'wht'], [88, 46, 23, 'yel'], [122, 44, 23, 'wht'], [148, 66, 21, 'yel'], [74, 76, 19, 'yel'], [104, 70, 21, 'wht'], [130, 78, 19, 'yel']].map(([x, y, r, hue]) => (
        <circle key={`${x}`} className={`s ${hue}`} cx={x} cy={y} r={r} />
      ))}
      <path className="s red" d="M40 82Q100 100 160 82L144 184H56Z" />
      <path className="s wht" d="M70 88L92 91L94 184H78ZM108 91L130 88L122 184H106Z" />
    </>
  ),
  cupcake: (
    <>
      <path className="s red" d="M46 112H154L138 184H62Z" />
      <path className="l" d="M76 116L82 180M100 116V180M124 116L118 180" />
      <path className="s pnk" d="M34 116C18 96 36 74 54 80C48 56 72 44 86 50H122C142 48 154 66 146 80C168 76 182 98 166 116Z" />
      <path className="s pnk" d="M74 54C70 34 92 26 104 24C122 26 134 40 126 54Z" />
      <circle className="s red" cx="102" cy="20" r="14" />
      <path className="l" d="M56 82Q96 100 144 82" />
    </>
  ),
  drink: (
    <>
      <rect className="s red" x="106" y="-4" width="12" height="100" rx="5" transform="rotate(16 112 90)" />
      <circle className="s yel" cx="150" cy="62" r="28" />
      <path className="l" d="M150 44V80M133 54L167 70M133 70L167 54" />
      <path className="s wht" d="M42 58H146L132 186H56Z" />
      <path className="s grn" d="M46 88H142L132 180H57Z" />
      <rect className="s wht" x="62" y="98" width="26" height="26" rx="5" transform="rotate(-14 75 111)" />
      <rect className="s wht" x="98" y="114" width="26" height="26" rx="5" transform="rotate(18 111 127)" />
      <path className="l" d="M70 144L74 166" />
    </>
  ),

  shrimp: (
    <>
      <path className="l" d="M152 62C164 38 178 36 192 46M146 54C150 32 164 20 180 20" />
      <path className="l" d="M82 100L98 112M80 116L96 122M92 90L106 102" />
      <path className="s red" d="M108 146L148 130L144 152L160 168L112 174Z" />
      <path className="s org" d="M160 74C132 20 38 40 32 108C30 160 78 188 122 170L112 140C90 146 70 132 72 108C74 84 104 74 130 90C146 98 164 90 160 74Z" />
      <path className="l" d="M84 46L94 78M48 74L78 90M34 118L72 116M60 162L84 136" />
      <circle className="s drk nl" cx="134" cy="66" r="7" />
    </>
  ),
  crab: (
    <>
      {mirrored(
        <>
          <path className="l" d="M50 128L18 132M54 142L24 158M66 152L46 178M54 104L42 82" />
          <path className="s red" d="M40 88C12 80 6 44 32 26L42 52L64 32C76 60 66 86 40 88Z" />
          <path className="l" d="M84 86V66" />
          <circle className="s wht" cx="84" cy="62" r="11" />
          <circle className="s drk nl" cx="86" cy="62" r="4.500" />
        </>,
      )}
      <path className="s red" d="M40 122C42 70 158 70 160 122C158 172 42 172 40 122Z" />
      <path className="l" d="M82 128Q100 144 118 128M58 112Q64 98 78 94" />
    </>
  ),
  octopus: (
    <>
      <path className="s pnk" d="M50 92C46 16 154 16 150 92C150 116 164 126 182 116C196 132 176 152 148 142C150 158 166 162 164 176C146 192 124 174 118 150C118 170 112 188 100 188C88 188 82 170 82 150C76 174 54 192 36 176C34 162 50 158 52 142C24 152 4 132 18 116C36 126 50 116 50 92Z" />
      {mirrored(<><circle className="s wht" cx="80" cy="88" r="14" /><circle className="s drk nl" cx="83" cy="90" r="6" /></>)}
      <path className="l" d="M90 116Q100 124 110 116M72 54Q82 42 96 42" />
    </>
  ),
  duck: (
    <>
      <path className="s org" d="M142 58L184 68Q178 84 144 82Z" />
      <path className="s brn" d="M14 108C40 122 66 108 90 100H142C168 112 174 138 160 156C142 182 70 184 42 160C26 146 14 128 14 108Z" />
      <path className="s wht" d="M90 92Q116 108 142 94L144 108Q116 122 86 108Z" />
      <path className="s grn" d="M88 96C74 56 92 28 120 28C152 28 162 68 142 98Q116 110 88 96Z" />
      <circle className="s drk nl" cx="130" cy="58" r="6" />
      <path className="l" d="M62 132C78 158 114 160 128 138" />
    </>
  ),
  venison: (
    <>
      {mirrored(
        <>
          <path className="l" d="M84 82C78 62 54 64 46 26M66 60L38 62M54 46L72 24" />
          <path className="s brn" d="M76 104C58 80 36 80 22 94C34 118 58 122 78 116Z" />
        </>,
      )}
      <path className="s brn" d="M66 98C66 70 134 70 134 98C136 128 122 180 100 182C78 180 64 128 66 98Z" />
      <path className="s wht" d="M84 148Q100 134 116 148C116 166 110 182 100 182C90 182 84 166 84 148Z" />
      <circle className="s drk" cx="100" cy="150" r="9" />
      {mirrored(<circle className="s drk nl" cx="84" cy="114" r="6" />)}
    </>
  ),
  tofu: (
    <>
      <path className="s wht" d="M24 72L100 108V184L24 146Z" />
      <path className="s gry" d="M176 72L100 108V184L176 146Z" />
      <path className="s wht" d="M100 36L176 72L100 108L24 72Z" />
      <path className="s brn" d="M62 64C62 44 126 40 138 62C148 78 128 80 126 92C122 104 112 98 108 86C92 88 64 84 62 64Z" />
      <circle className="s grn" cx="90" cy="62" r="9" />
      <circle className="s grn" cx="114" cy="66" r="8" />
      <path className="l" d="M44 104v14M66 130v12M140 122l12 -6" />
    </>
  ),
  couscous: (
    <>
      <path className="s org" d="M34 134C62 114 84 82 88 46H112C116 82 138 114 166 134Z" />
      <circle className="s yel" cx="100" cy="34" r="15" />
      <path className="l" d="M64 114l12 -12l12 12l12 -12l12 12l12 -12l12 12" />
      <path className="s red" d="M22 144H178C174 172 160 182 136 182H64C40 182 26 172 22 144Z" />
      <rect className="s blu" x="14" y="130" width="172" height="17" rx="8" />
    </>
  ),
  noodles: (
    <>
      <rect className="s brn" x="112" y="4" width="10" height="96" rx="4" transform="rotate(18 117 90)" />
      <rect className="s brn" x="128" y="8" width="10" height="96" rx="4" transform="rotate(30 133 94)" />
      <path className="s yel" d="M42 92C26 62 54 46 70 56C78 32 110 34 116 52C138 42 166 60 156 92Z" />
      <path className="l" d="M58 88C54 68 82 66 82 86M82 66C94 54 112 62 106 78M112 88C110 68 138 66 138 86" />
      <path className="s wht" d="M34 84H166L148 180H52Z" />
      <circle className="s red" cx="100" cy="132" r="24" />
      <path className="l" d="M86 127q7 -8 14 0t14 0M86 139q7 -8 14 0t14 0" />
    </>
  ),
  tortilla: (
    <>
      <path className="s grn" d="M26 124C16 100 38 92 42 78C44 58 68 64 76 48C88 32 104 48 118 38C134 30 142 52 156 58C174 64 168 86 182 96C192 112 182 126 178 134Z" />
      <circle className="s red" cx="72" cy="70" r="15" />
      <circle className="s red" cx="142" cy="74" r="15" />
      <circle className="s red" cx="106" cy="58" r="15" />
      <path className="s yel" d="M14 160C14 100 58 74 100 74C142 74 186 100 186 160Q186 170 176 170H24Q14 170 14 160Z" />
      <path className="l" d="M48 128l6 -4M84 104l7 2M118 134l7 -3M146 116l5 5M76 146l7 2M150 150l6 -3" />
    </>
  ),
  corn: (
    <>
      <path className="s yel" d="M100 14C136 18 144 78 134 132C126 162 74 162 66 132C56 78 64 18 100 14Z" />
      <path className="l" d="M84 32V140M100 22V140M116 32V140M66 54H134M62 78H138M64 102H136" />
      {mirrored(<path className="s grn" d="M100 188C46 184 26 136 38 82C66 96 92 130 100 188Z" />)}
    </>
  ),
  sweetpotato: (
    <>
      <path className="s red" d="M14 112C22 70 66 78 94 58C122 38 164 26 182 52C196 82 164 108 138 130C106 158 58 168 30 150C16 140 10 128 14 112Z" />
      <path className="l" d="M50 96l12 6M96 76l8 10M142 56l12 4M40 130l10 -2" />
      <circle className="s red" cx="134" cy="140" r="38" />
      <circle className="s org nl" cx="134" cy="140" r="28" />
      <path className="l" d="M122 132l6 6M140 126l6 5M134 152l8 -2" />
    </>
  ),
  pastry: (
    <>
      <path className="s org" d="M14 146C0 88 46 36 100 36C154 36 200 88 186 146C182 166 158 164 150 146C142 122 124 112 100 112C76 112 58 122 50 146C42 164 18 166 14 146Z" />
      <path className="l" d="M80 40L76 112M120 40L124 112M44 60L58 122M156 60L142 122M18 104L46 136M182 104L154 136" />
    </>
  ),
  plantain: (
    <>
      <g transform="rotate(-22 60 30)">
        <path className="s yel" d="M38 36C30 100 72 168 156 170C176 168 184 152 178 142C122 142 86 98 78 34Z" />
      </g>
      <path className="s grn" d="M38 36C30 100 66 172 146 178C166 178 176 162 170 150C118 146 86 98 78 34Z" />
      <path className="s brn" d="M34 40L42 10H70L82 36Q58 46 34 40Z" />
      <path className="l" d="M58 58C62 104 90 146 136 160" />
    </>
  ),
}

/** Paints a drawing on top of three fatter copies of itself, which make the echo lines. */
const Paint = ({ children, moving, className = '' }: { children: ReactNode; moving?: boolean; className?: string }) => (
  <svg className={`art ${moving ? 'moving' : ''} ${className}`} viewBox="0 0 200 200" aria-hidden="true">
    <g className="all">
      {[3, 2, 1].map((n) => <g key={n} className={`echo echo${n}`}>{children}</g>)}
      {children}
    </g>
  </svg>
)

export type ArtName = keyof typeof ART
export const Art = ({ name, ...rest }: { name: ArtName; moving?: boolean; className?: string }) => <Paint {...rest}>{ART[name]}</Paint>

/** The parts of a recipe that decide its picture. */
export type Plated = Pick<Recipe, 'category' | 'protein' | 'carb' | 'picture'>

export const CATEGORY_ART: Record<Category, ArtName> = {
  breakfast: 'egg', main: 'serve', soup: 'soup', side: 'none', snack: 'popcorn', dessert: 'cupcake', drink: 'drink',
}

/** Up to four things, back row first; more turns to mush. A cake has no meat or carbs to show, so it shows what kind of dish it is. */
function onPlate(r: Plated): ArtName[] {
  if (r.picture !== 'auto') return [r.picture]
  const foods = [...r.carb.filter((c) => c !== 'none').slice(0, 2), ...r.protein.filter((p) => p !== 'veggie').slice(0, 2)]
  if (foods.length > 1) return foods
  return r.category[0] === 'main' ? [r.carb[0], r.protein[0]] : [...foods, CATEGORY_ART[r.category[0]]]
}
const PLACES: Record<number, string[]> = {
  1: ['translate(32 8) scale(.68)'],
  2: ['translate(6 22) scale(.6)', 'translate(80 40) scale(.58)'],
  3: ['translate(50 -4) scale(.5)', 'translate(2 46) scale(.5)', 'translate(98 48) scale(.5)'],
  4: ['translate(14 -4) scale(.47)', 'translate(92 -4) scale(.47)', 'translate(4 52) scale(.47)', 'translate(102 52) scale(.47)'],
}
const dish = (r: Plated) => (
  <>
    <ellipse className="s wht" cx="100" cy="142" rx="96" ry="34" />
    <ellipse className="l" cx="100" cy="140" rx="72" ry="21" />
    {onPlate(r).map((name, i, all) => (
      <g key={name} className="small" transform={PLACES[all.length][i]}>{ART[name]}</g>
    ))}
  </>
)
export const Dish = ({ recipe }: { recipe: Plated }) => <Paint className="dish">{dish(recipe)}</Paint>

/** The still grid behind a big picture. `id` must be unique on the page. */
export const Wall = ({ id, art }: { id: string; art: ArtName | Plated }) => {
  const drawing = typeof art === 'string' ? ART[art] : dish(art)
  return (
    <svg className="wall" aria-hidden="true">
      <pattern id={id} width="190" height="190" patternUnits="userSpaceOnUse">
        <g transform="translate(12 12) scale(.36)">{drawing}</g>
        <g transform="translate(107 107) scale(.36)">{drawing}</g>
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

/** The wobbly pen line, in three versions to flick between. Rendered once at the top of the app. */
export const ArtDefs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    {[1, 2, 3].map((n) => (
      <filter key={n} id={`wobble${n}`} filterUnits="userSpaceOnUse" x="-40" y="-60" width="280" height="310">
        <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed={n * 7} />
        <feDisplacementMap in="SourceGraphic" scale="8" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    ))}
  </svg>
)
