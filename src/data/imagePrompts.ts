/**
 * ERAS 16유형별 이미지 생성 프롬프트
 * Art nouveau tarot card illustration 스타일
 *
 * 유형 코드 변환:
 * H = High (대문자 S, R, K, V)
 * L = Low (소문자 s, r, k, v)
 *
 * 예: lHHl = sRKv, HHHH = SRKV
 */

export interface TypePrompt {
  typeCode: string
  typeName: string
  colorConcept: string
  promptFemale: string
  promptMale: string
}

export const imagePrompts: Record<string, TypePrompt> = {
  // 1. sRKv - 항구를 기억하는 선원 (lHHl)
  'sRKv': {
    typeCode: 'sRKv',
    typeName: '항구를 기억하는 선원',
    colorConcept: '폭풍 속 따뜻한 귀환점',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in deep navy blue sailor coat with brass buttons and burgundy inner lining, clutching a brass compass with verdigris patina to her chest, eyes gazing at distant amber-gold harbor lights, background with churning prussian blue and dark teal waves, misty grey-lavender fog, warm orange lighthouse beam cutting through, weathered rope in sienna brown and oxidized anchor in dark bronze frame the edges, silver waning crescent moon, antique gold ornate frame with wave-weathered patina, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in deep navy blue sailor coat with bronze buttons and burgundy inner lining, firmly gripping a brass compass with verdigris patina in his hand, gazing with determined expression toward distant amber-gold harbor lights, background with churning prussian blue and dark teal waves, misty grey-lavender fog, warm orange lighthouse beam cutting through, weathered rope in sienna brown and oxidized anchor in dark bronze frame the edges, silver waning crescent moon, antique gold ornate frame with wave-weathered patina, vertical composition'
  },

  // 2. SrKV - 고요 속에서 자라는 정원사 (HlHH)
  'SrKV': {
    typeCode: 'SrKV',
    typeName: '고요 속에서 자라는 정원사',
    colorConcept: '대지의 안정과 생명',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in sage green linen robe with clay-brown belt, kneeling beside a coral-pink blooming flower in terracotta pot, holding copper watering can, background with warm sand-beige geometric garden architecture, rich dark soil cross-section showing ivory roots, soft morning light in pale yellow-cream, balanced color palette with olive green foliage, rust-orange clay pots, natural wood brown frame elements, rose gold ornate frame with botanical engravings, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in sage green gardener\'s robe with clay-brown belt, carefully tending to a coral-pink blooming flower in terracotta pot, holding copper watering can with steady hands, background with warm sand-beige geometric garden architecture, rich dark soil cross-section showing ivory roots, soft morning light in pale yellow-cream, balanced color palette with olive green foliage, rust-orange clay pots, natural wood brown frame elements, rose gold ornate frame with botanical engravings, vertical composition'
  },

  // 3. srkV - 꿈을 접어두는 몽상가 (lllH)
  'srkV': {
    typeCode: 'srkV',
    typeName: '꿈을 접어두는 몽상가',
    colorConcept: '희미한 잠재성',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in dusty lavender nightgown with pearl-grey trim, holding origami star map in pale silver paper against her heart, eyes closed, surrounded by floating paper cranes in soft rose and lilac, background with faded indigo constellation patterns slowly emerging through misty mauve nebula, sleeping moon with closed eyes in pale cream, dreamy atmosphere with ash-grey shadows, muted rose-gold ornate frame with origami fold patterns, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in dusty lavender robe with pearl-grey trim, holding origami star map in pale silver paper with thoughtful expression, eyes contemplative, surrounded by floating paper cranes in soft rose and lilac, background with faded indigo constellation patterns slowly emerging through misty mauve nebula, sleeping moon with closed eyes in pale cream, dreamy atmosphere with ash-grey shadows, muted rose-gold ornate frame with origami fold patterns, vertical composition'
  },

  // 4. SrkV - 바람을 기다리는 나침반 (HllH)
  'SrkV': {
    typeCode: 'SrkV',
    typeName: '바람을 기다리는 나침반',
    colorConcept: '중립적 대기 상태',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in minimalist dove-grey coat with platinum buttons, holding oversized brass compass with mother-of-pearl face, standing at edge of limestone cliff overlooking pewter-grey ocean, background with translucent champagne-gold wind current lines, weather vanes in oxidized copper, suspended in pale sky-blue atmosphere, cool color palette with silver-blue tones, cool beige stone, brushed platinum ornate frame with compass calibration marks in steel-grey ink, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in minimalist dove-grey coat with platinum buttons, holding oversized brass compass with mother-of-pearl face and trembling needle, observing with attentive posture at edge of limestone cliff overlooking pewter-grey ocean, background with translucent champagne-gold wind current lines, weather vanes in oxidized copper suspended in pale sky-blue atmosphere, cool color palette with silver-blue tones, cool beige stone, brushed platinum ornate frame with compass calibration marks in steel-grey ink, vertical composition'
  },

  // 5. sRkV - 바람을 앞서 달리는 사자 (lHlH)
  'sRkV': {
    typeCode: 'sRkV',
    typeName: '바람을 앞서 달리는 사자',
    colorConcept: '폭발적 에너지',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in crimson leather armor with black straps, golden lion mask pushed up, gripping blazing torch with orange-yellow flames overhead, deep purple cape whipping wildly, hair flying in wind, background with burnt sienna motion blur, electric cobalt-blue lightning trails, charcoal storm clouds, scarlet-red energy bursts, black smoke wisps, fierce color contrast, burnished copper ornate frame with flame patterns in red-gold enamel, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in crimson leather armor with black straps and deep purple cape, golden lion mask pushed up on forehead, gripping blazing torch with orange-yellow flames raised high with powerful stance, cape and hair whipping violently in wind, background with burnt sienna motion blur, electric cobalt-blue lightning trails, charcoal storm clouds, scarlet-red energy bursts, black smoke wisps, fierce color contrast, burnished copper ornate frame with flame patterns in red-gold enamel, vertical composition'
  },

  // 6. SRkV - 별을 따라 걷는 방랑자 (HHlH)
  'SRkV': {
    typeCode: 'SRkV',
    typeName: '별을 따라 걷는 방랑자',
    colorConcept: '우주적 고독',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in layered indigo-blue traveler\'s cloak with faded brown leather straps, weathered khaki travel bags, holding oak-wood walking staff, looking up at infinite midnight-blue starry sky with silver-white stars, background with deep space purple nebula, scattered belongings in dusty tan and worn olive-green, golden path lines diverging into cosmos, tired yet determined expression, oxidized silver ornate frame with constellation maps in white-gold, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in layered indigo-blue traveler\'s cloak with faded brown leather straps and weathered khaki travel bags, holding oak-wood walking staff, looking upward at infinite midnight-blue starry sky with silver-white stars and adventurous yet tired expression, background with deep space purple nebula, scattered belongings in dusty tan and worn olive-green, golden path lines diverging into cosmos, oxidized silver ornate frame with constellation maps in white-gold, vertical composition'
  },

  // 7. SRKv - 불씨를 품은 수호자 (HHHl)
  'SRKv': {
    typeCode: 'SRKv',
    typeName: '불씨를 품은 수호자',
    colorConcept: '성화의 지속',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in heavy burgundy-red ceremonial cloak with gold embroidery, embracing a brass lantern with warm amber-orange ember glow, standing before ancient grey stone fortress wall with moss-green patches, one hand shielding flame, background with dark charcoal stone architecture, eternal flame symbols in antique gold, protective atmosphere with warm cinnamon-brown shadows, rich bronze ornate frame with fortress battlements carved in relief, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in heavy burgundy-red ceremonial robe with gold embroidery, embracing a brass lantern with warm amber-orange ember glow with both hands in guarding gesture, standing with resolute posture before ancient grey stone fortress wall with moss-green patches, background with dark charcoal stone architecture, eternal flame symbols in antique gold, protective atmosphere with warm cinnamon-brown shadows, rich bronze ornate frame with fortress battlements carved in relief, vertical composition'
  },

  // 8. sRkv - 빛을 쉬게 하는 등대 (lHll)
  'sRkv': {
    typeCode: 'sRkv',
    typeName: '빛을 쉬게 하는 등대',
    colorConcept: '황혼의 이완',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in soft coral-pink lighthouse keeper\'s shirt with faded denim vest, gently setting down flickering brass lantern with pale yellow-cream light, sitting on whitewashed lighthouse steps, background with evening sky transitioning from peach to lavender-purple gradient, calm aquamarine ocean after storm, lighthouse tower in weathered ivory-white with rust-red accents, faded rose-gold ornate frame with dimming light ray patterns, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in soft coral-pink lighthouse keeper\'s shirt with faded denim vest, gently lowering flickering brass lantern with pale yellow-cream light, weary but peaceful expression, sitting on whitewashed lighthouse steps, background with evening sky transitioning from peach to lavender-purple gradient, calm aquamarine ocean after storm, lighthouse tower in weathered ivory-white with rust-red accents, faded rose-gold ornate frame with dimming light ray patterns, vertical composition'
  },

  // 9. Srkv - 성벽 안의 정원 (Hlll)
  'Srkv': {
    typeCode: 'Srkv',
    typeName: '성벽 안의 정원',
    colorConcept: '고립된 보호',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in simple ivory-cream scholar\'s hanbok with jade-green trim, sitting cross-legged in enclosed courtyard, high ash-grey stone walls with dark moss patches, single bonsai tree in celadon-green ceramic pot, background with rough granite wall texture, locked iron gate in dark charcoal-black, internal peace atmosphere with cool grey-blue shadows, pale green lichen details, oxidized brass ornate frame with stone brick patterns, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in simple ivory-cream scholar\'s robe with jade-green trim, standing quietly within enclosed courtyard, holding or observing bonsai tree in celadon-green ceramic pot with serene expression, surrounded by high ash-grey stone walls with dark moss patches, background with rough granite wall texture, locked iron gate in dark charcoal-black, internal peace atmosphere with cool grey-blue shadows, pale green lichen details, oxidized brass ornate frame with stone brick patterns, vertical composition'
  },

  // 10. SrKv - 시간을 돌보는 파수꾼 (HlHl)
  'SrKv': {
    typeCode: 'SrKv',
    typeName: '시간을 돌보는 파수꾼',
    colorConcept: '기계적 조화',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in bronze-brown watchman\'s vest with copper buttons over cream shirt, checking large rose-gold pocket watch, adjusting sand-filled hourglass in honey-amber glass, surrounded by floating clock mechanisms in brushed brass and aged silver, background with flowing sand in warm caramel tones, metronome in dark walnut wood, circadian rhythm patterns in soft gold, warm mechanical atmosphere, antique copper ornate frame with clock gear engravings, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in bronze-brown watchman\'s vest with copper buttons over cream shirt, checking large rose-gold pocket watch with patient steady gaze, adjusting sand-filled hourglass in honey-amber glass, surrounded by floating clock mechanisms in brushed brass and aged silver, background with flowing sand in warm caramel tones, metronome in dark walnut wood, circadian rhythm patterns in soft gold, warm mechanical atmosphere, antique copper ornate frame with clock gear engravings, vertical composition'
  },

  // 11. srKv - 은은한 온기를 품은 등잔 (llHl)
  'srKv': {
    typeCode: 'srKv',
    typeName: '은은한 온기를 품은 등잔',
    colorConcept: '지속적 포근함',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in cozy oatmeal-beige knit shawl with cinnamon-brown accents, cradling small brass oil lamp with warm honey-gold flame, sitting in reading nook with mahogany-brown wooden chair, background with soft bokeh in butterscotch-yellow light, warm textile patterns in rust-orange and cream, gentle glow in apricot tones, comfort atmosphere with caramel shadows, rose-gold ornate frame with textile weave and soft halo patterns, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in cozy oatmeal-beige knit sweater with cinnamon-brown accents, cradling small brass oil lamp with warm honey-gold flame with stable steady grip, wrapped in comfortable attire, sitting in reading nook with mahogany-brown wooden chair, background with soft bokeh in butterscotch-yellow light, warm textile patterns in rust-orange and cream, gentle glow in apricot tones, comfort atmosphere with caramel shadows, rose-gold ornate frame with textile weave and soft halo patterns, vertical composition'
  },

  // 12. SRKV - 자유로운 연금술사 (HHHH)
  'SRKV': {
    typeCode: 'SRKV',
    typeName: '자유로운 연금술사',
    colorConcept: '4원소 완벽 균형',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in elegant emerald-green alchemist\'s robe with sapphire-blue sleeves and ruby-red belt, confidently holding spherical glass flask containing four-layer liquid (brown earth, blue water, red fire, white air), standing at center of circular diagram in gold-leaf on cream parchment background, elemental symbols orbiting: green earth crystals, blue water drops, orange fire wisps, silver air currents, vibrant balanced palette, 24-karat gold ornate frame with elemental symbol inlays in colored enamel, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in elegant emerald-green alchemist\'s robe with sapphire-blue sleeves and ruby-red belt, confidently holding spherical glass flask containing four-layer liquid (brown earth, blue water, red fire, white air) with confident expression, standing at center of circular diagram in gold-leaf on cream parchment background, elemental symbols orbiting: green earth crystals, blue water drops, orange fire wisps, silver air currents, vibrant balanced palette, 24-karat gold ornate frame with elemental symbol inlays in colored enamel, vertical composition'
  },

  // 13. SRkv - 잠들지 않은 시계의 파수꾼 (HHll)
  'SRkv': {
    typeCode: 'SRkv',
    typeName: '잠들지 않은 시계의 파수꾼',
    colorConcept: '냉철한 긴장',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in formal steel-blue watchman uniform with silver insignia, surrounded by dozens of ticking clocks (black iron, white porcelain faces, red second hands), hands reaching toward multiple timepieces, visible stress in eyes, background with overlapping clock faces creating shadow patterns in slate-grey and cool charcoal, urgent ticking atmosphere with cold fluorescent-white highlights, sharp silver ornate frame with multiple clock dials in gunmetal-grey, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in formal steel-blue watchman uniform with silver insignia, surrounded by dozens of ticking clocks (black iron, white porcelain faces, red second hands), hands reaching toward multiple timepieces simultaneously with intense focused expression, visible stress in eyes, background with overlapping clock faces creating shadow patterns in slate-grey and cool charcoal, urgent ticking atmosphere with cold fluorescent-white highlights, sharp silver ornate frame with multiple clock dials in gunmetal-grey, vertical composition'
  },

  // 14. srkv - 잠시 쉬어가는 방의 거주자 (llll)
  'srkv': {
    typeCode: 'srkv',
    typeName: '잠시 쉬어가는 방의 거주자',
    colorConcept: '완전한 휴지',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in oversized pale lavender loungewear with soft grey trim, lying on cushioned daybed in dusty rose velvet, one arm draped lazily, background with drawn curtains in warm taupe, paused clock with ivory face and stopped brass hands, dust particles floating in dim filtered light showing pale yellow-cream rays, complete stillness in muted color palette with ash-grey shadows, faded silver ornate frame with fabric drape patterns, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in oversized pale lavender loungewear with soft grey trim, resting on cushioned daybed in dusty rose velvet in peaceful relaxed pose, one arm draped lazily, background with drawn curtains in warm taupe, paused clock with ivory face and stopped brass hands, dust particles floating in dim filtered light showing pale yellow-cream rays, complete stillness in muted color palette with ash-grey shadows, faded silver ornate frame with fabric drape patterns, vertical composition'
  },

  // 15. srKV - 조용히 다시 짜는 직조공 (llHH)
  'srKV': {
    typeCode: 'srKV',
    typeName: '조용히 다시 짜는 직조공',
    colorConcept: '재건의 과정',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in natural linen tunic in ecru-cream with clay-brown apron, at wooden loom in walnut-brown, hands threading bright golden-yellow yarn through partially reconstructed tapestry showing geometric patterns in terracotta-orange and teal-blue, unraveled threads in silver-grey on one side, new pattern emerging in warm gold and sage-green, background with weaving diagrams in sepia ink on parchment, artisan atmosphere, aged bronze ornate frame with woven textile relief patterns, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in natural linen tunic in ecru-cream with clay-brown apron, at wooden loom in walnut-brown, working with precise skilled hand movements threading bright golden-yellow yarn through partially reconstructed tapestry showing geometric patterns in terracotta-orange and teal-blue, unraveled threads in silver-grey on one side, new pattern emerging in warm gold and sage-green, background with weaving diagrams in sepia ink on parchment, artisan atmosphere, aged bronze ornate frame with woven textile relief patterns, vertical composition'
  },

  // 16. sRKV - 파도를 건너는 항해자 (lHHH)
  'sRKV': {
    typeCode: 'sRKV',
    typeName: '파도를 건너는 항해자',
    colorConcept: '폭풍 돌파',
    promptFemale: 'Flat 2D, Art nouveau tarot card illustration, young Asian woman in bold cobalt-blue navigator\'s coat with brass buttons and white shirt collar, gripping ship\'s wheel in dark mahogany wood with brass fittings, legs braced, confident smile, background with massive turquoise-teal waves crashing with white foam spray, storm clouds in dark slate-grey transforming to clear cerulean-blue sky with golden sunlight breaking through, journey path marked in bright gold through indigo-blue turbulent waters, dramatic color contrast, burnished gold ornate frame with wave crest and navigation compass in aged brass, vertical composition',
    promptMale: 'Flat 2D, Art nouveau tarot card illustration, young Asian man in bold cobalt-blue navigator\'s coat with brass buttons and white shirt collar, gripping ship\'s wheel in dark mahogany wood with brass fittings with strong determined stance, legs braced, confident smile despite chaos, background with massive turquoise-teal waves crashing with white foam spray, storm clouds in dark slate-grey transforming to clear cerulean-blue sky with golden sunlight breaking through, journey path marked in bright gold through indigo-blue turbulent waters, dramatic color contrast, burnished gold ornate frame with wave crest and navigation compass in aged brass, vertical composition'
  }
}

/**
 * 유형과 성별에 맞는 이미지 프롬프트 가져오기
 */
export function getImagePrompt(typeCode: string, gender?: string): string {
  const typePrompt = imagePrompts[typeCode]

  if (!typePrompt) {
    console.warn(`⚠️ 이미지 프롬프트를 찾을 수 없습니다: ${typeCode}`)
    // 기본값으로 SRKV 반환
    return gender === '여성' || gender === '여' || gender === 'female'
      ? imagePrompts['SRKV'].promptFemale
      : imagePrompts['SRKV'].promptMale
  }

  const isFemale = gender === '여성' || gender === '여' || gender === 'female' || gender?.toLowerCase() === 'female'

  return isFemale ? typePrompt.promptFemale : typePrompt.promptMale
}

/**
 * 유형 정보 가져오기
 */
export function getTypePromptInfo(typeCode: string): TypePrompt | null {
  return imagePrompts[typeCode] || null
}
