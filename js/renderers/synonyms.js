// 같은 뜻의 다른 표기(한글 ↔ 영어 등). 한 줄 = 한 묶음, " = "로 나눈다.
// 핵심어가 묶음의 어느 하나와 같으면, 답에 묶음의 다른 표기를 써도 맞다 (모든 과목·덱 공통).
// 새 용어가 생기면 여기에 한 줄 추가한다.
const GROUPS = `
사이토크롬 c = cytochrome c = 시토크롬 c
아팝토솜 = apoptosome = 아폽토솜
세포사멸 = apoptosis = 아폽토시스
리소좀 = lysosome
소포체 = endoplasmic reticulum = ER
미토콘드리아 외막 = mitochondrial outer membrane = outer mitochondrial membrane
미토콘드리아 = mitochondria = mitochondrion = mitochondrial
외막 = outer membrane
내인성 = intrinsic
외인성 = extrinsic
엔도사이토시스 = endocytosis = 세포내이입
글루타티온 = glutathione = GSH
인슐린 = insulin
스테로이드 = steroid
아라키돈산 = arachidonic acid
류코트라이엔 = leukotriene = LT
리폭시제네이스 = lipoxygenase = LOX = 리폭시게나제
스핑고미엘리네이스 = sphingomyelinase = 스핑고미엘리나제
스핑고미엘린 = sphingomyelin
세라마이드 = ceramide
포스포콜린 = phosphocholine
포스파티딜세린 = phosphatidylserine = PS
포스파티딜에탄올아민 = phosphatidylethanolamine = PE
아데닐릴 고리화효소 = adenylyl cyclase = adenylate cyclase = 아데닐산 고리화효소 = AC
수송체 = transporter = carrier
채널 = channel = 통로
뉴클레이스 = nuclease = 핵산분해효소
프라이머 = primer
마이크로어레이 = microarray
압타머 = aptamer
항원 = antigen
면역증강제 = adjuvant = 애주번트
약독화 = attenuated = attenuation
인산화 = phosphorylation
탈인산화 = dephosphorylation
자가인산화 = autophosphorylation
ADP-리보실화 = ADP-ribosylation
가수분해 = hydrolysis
탈카복실화 = decarboxylation = 탈탄산
등전점 = isoelectric point = pI
변성 = denaturation
이황화결합 = disulfide bond = S-S
수소결합 = hydrogen bond
피로글루타메이트 = pyroglutamate
N-아세틸글루코사민 = N-acetylglucosamine = GlcNAc
N-말단 = N-terminus = N말단
낭성 섬유증 = cystic fibrosis = CF
복제 기점 = origin of replication = ori
선택 표지 = selection marker = selectable marker
클로닝 자리 = cloning site = MCS
사이클로뷰테인 피리미딘 이량체 = cyclobutane pyrimidine dimer = CPD
6-4 광산물 = 6-4 photoproduct
단순확산 = simple diffusion
촉진확산 = facilitated diffusion
능동수송 = active transport
1차 능동수송 = primary active transport
2차 능동수송 = secondary active transport
농도 구배 = concentration gradient
삼투압 = osmotic pressure
칼시트라이올 = calcitriol
종양유전자 의존성 = oncogene addiction
게이트키퍼 = gatekeeper
혈당 감지기 = glucose sensor
무스카린 = muscarinic
X선 결정 = X-ray crystallography = X선 결정학
전기영동 = electrophoresis
원심분리 = centrifugation
면역분석법 = immunoassay
세포 배양 = cell culture
라만 시프트 = Raman shift
라디오파 = radio wave = RF
자외선 = ultraviolet = UV
핵스핀 = nuclear spin
자기장 = magnetic field
발색단 = chromophore
조색단 = auxochrome
장파장 이동 = bathochromic shift = red shift = 적색 이동
단파장 이동 = hypsochromic shift = blue shift = 청색 이동
흡광증가 = hyperchromic = 농색 효과
흡광감소 = hypochromic = 담색 효과
비공유전자쌍 = lone pair = 고립전자쌍 = n
쌍극자 모멘트 = dipole moment
들뜬상태 = excited state
바닥상태 = ground state
인광 = phosphorescence
일중항 = singlet
사중선 = quartet
자가소광 = self-quenching
광전증배관 = photomultiplier tube = PMT
회절격자 = diffraction grating = grating
분광기 = monochromator = spectrometer
중수소등 = deuterium lamp = D2 lamp
텅스텐등 = tungsten lamp
중공음극램프 = hollow cathode lamp = HCL
열전기쌍 = thermocouple
석영 = quartz
원자화 = atomization
이온화 억제제 = ionization suppressor
이온화부 = ion source = 이온원
이온분리부 = mass analyzer = 질량분석부
질량필터 = mass filter
조각이온 = fragment ion
비행시간 = time of flight = TOF
충돌실 = collision cell
시료실 = sample compartment
검량선법 = calibration curve = 검정곡선법
표준물 첨가법 = standard addition = 표준물첨가법
중원소 효과 = heavy atom effect
배진동 = overtone
파수 = wavenumber
지문 = fingerprint
신축 = stretching
아르곤 = argon = Ar
헬륨 = helium = He
제논 = xenon = Xe
수은 = mercury = Hg
붕소 = boron = B
산소 = oxygen
질소 = nitrogen
탄소 = carbon
카보닐 = carbonyl = C=O
카보닐 산소 = carbonyl oxygen
케톤 = ketone
케토 = keto
엔올 = enol
엔올 음이온 = enolate
엔아민 = enamine
알돌 축합 = aldol condensation = aldol
마이클 = Michael
에스터 = ester
아마이드 = amide
나이트릴 = nitrile
할라이드 = halide
산 염화물 = acid chloride = acyl chloride
알켄 = alkene
알킬 = alkyl
아릴 = aryl
프로필 = propyl
페놀 = phenol
아닐린 = aniline
인돌 = indole
피롤 = pyrrole
피롤리딘 = pyrrolidine
피리딘 = pyridine
피리미딘 = pyrimidine
피페리딘 = piperidine
벤즈알데하이드 = benzaldehyde
아세토페논 = acetophenone
아세토아세트산 = acetoacetic acid = acetoacetate
폼알데하이드 = formaldehyde
프로판알 = propanal
사이클로헥산온 = cyclohexanone
2-사이클로헥센온 = 2-cyclohexenone
메틸 바이닐 케톤 = methyl vinyl ketone = MVK
숙신산 = succinic acid
숙신산 무수물 = succinic anhydride
프탈산 = phthalic acid
설파닐아미드 = sulfanilamide
다이아조늄 = diazonium
다이아이소프로필아민 = diisopropylamine
카테콜보레인 = catecholborane
유기붕소 = organoborane
이소프로필 부티레이트 = isopropyl butyrate
o-알릴페놀 = o-allylphenol
바이사이클로[4.1.0]헵테인 = bicyclo[4.1.0]heptane
나이트로화 = nitration
라세미화 = racemization
재배열 = rearrangement
β-제거 = β-elimination
β-케토 에스터 = β-keto ester
활성 메틸렌 = active methylene
방향족 = aromatic
방향족성 = aromaticity
콘쥬게이션 = conjugation = 공액
공역 = conjugated = conjugation = 공액
공명 = resonance
친핵성 = nucleophilicity = nucleophilic
비친핵성 = non-nucleophilic
입체특이적 = stereospecific
궤도 대칭 = orbital symmetry
전기음성도 = electronegativity
질소 반전 = nitrogen inversion
환원제 = reducing agent
산화 = oxidation
수산화물 = hydroxide
탄산염 = carbonate
질산염 = nitrate
인산염 = phosphate
황산 = sulfuric acid
완충용액 = buffer
착물 = complex
에틸렌 = ethylene
단량체 = monomer
올리고머 = oligomer
개시제 = initiator
부가중합 = addition polymerization
축합중합 = condensation polymerization
공중합 = copolymerization
그래프트 = graft
블록 = block
블렌드 = blend
랜덤 = random
교대 = alternating
아이소택틱 = isotactic
가교 = crosslinking = cross-linking
엉킴 = entanglement
수평균 = number average = Mn
중량평균 = weight average = Mw
유리상 = glassy
고무상 = rubbery
점탄성 = viscoelasticity
탄성 = elasticity
탄성률 = modulus = elastic modulus
소성 = plasticity
취성 = brittleness
응력 = stress
열가소성 = thermoplastic
열경화성 = thermosetting
가소제 = plasticizer
하이드로젤 = hydrogel
알긴산 = alginate = alginic acid
생분해성 = biodegradable
생체적합성 = biocompatibility
생체반응성 = bioresponsive
생체이용률 = bioavailability
프로드럭 = prodrug
프리포뮬레이션 = preformulation
바이오시밀러 = biosimilar
바이오베터 = biobetter
고체분산체 = solid dispersion
미립구 = microsphere
임플란트 = implant
코팅 = coating
코팅제 = coating agent
서방형 = sustained release = SR
부형제 = excipient
결합제 = binder
붕해제 = disintegrant
활택제 = lubricant
유동화제 = glidant
현탁제 = suspending agent
투과증진제 = permeation enhancer
동결보호제 = cryoprotectant
가용화 = solubilization
용해도 = solubility
용출 = dissolution
팽윤 = swelling
침식 = erosion
응집 = aggregation = agglomeration
현탁 = suspension
접촉각 = contact angle
표면적 = surface area
진밀도 = true density
과립밀도 = granule density
유동층 = fluidized bed
습식 = wet
건식 = dry
대수정규분포 = log-normal distribution
기하평균지름 = geometric mean diameter
기하표준편차 = geometric standard deviation
투영지름 = projected diameter
Stokes 지름 = Stokes diameter
침강속도 = sedimentation velocity
함량 균일성 = content uniformity
비등방성 = anisotropy
승화 = sublimation
수화수 = water of hydration
매트릭스 = matrix
열역학적 = thermodynamic
속도론적 = kinetic
활성화 에너지를 낮춘다 = lower activation energy
공리주의 = utilitarianism
의무론 = deontology
덕윤리 = virtue ethics
결과주의 = consequentialism
상대주의 = relativism
절대주의 = absolutism
공동체주의 = communitarianism
자유주의 = liberalism
평등주의 = egalitarianism
메타윤리학 = metaethics
기술윤리학 = descriptive ethics
실천윤리학 = practical ethics = 응용윤리학 = applied ethics
생명윤리 = bioethics
자율성 = autonomy
선행 = beneficence
정의 = justice
해악금지 = nonmaleficence = 악행금지
온정적 간섭주의 = paternalism = 온정주의
사전동의 = informed consent = 고지된 동의 = 충분한 설명에 의한 동의
자기결정능력 = competence
자기결정권 = self-determination
이해상충 = conflict of interest = COI
적극적 안락사 = active euthanasia
양심적 거부 = conscientious objection
무지의 베일 = veil of ignorance
최소 수혜자 = least advantaged
다수결의 횡포 = tyranny of the majority
쾌고감수능력 = sentience
벤담 = Bentham
칸트 = Kant
아리스토텔레스 = Aristotle
샌델 = Sandel
피터 싱어 = Peter Singer
니버 = Niebuhr
에토스 = ethos
전문직업성 = professionalism
뉘른베르크 강령 = Nuremberg Code
헬싱키 선언 = Declaration of Helsinki
벨몬트 보고서 = Belmont Report
탈리도마이드 = thalidomide
Ct가 작다 = Ct가 짧다
일반의약품 = OTC = over-the-counter
`;

// 한 줄 = 이름 목록
export const SYNONYM_GROUPS = GROUPS.trim().split("\n").map((l) => l.split(" = ").map((x) => x.trim()).filter(Boolean));
