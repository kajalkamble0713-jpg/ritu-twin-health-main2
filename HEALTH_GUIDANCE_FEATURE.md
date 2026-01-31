# Health Guidance & Practices Feature - Implementation Guide

## Overview

The **Health Guidance & Practices** page is a post-assessment feature that provides personalized Ayurvedic recommendations based on the user's calculated Prakriti (constitutional type) and current season. This page creates a holistic health improvement plan using dosha-specific lifestyle, dietary, and wellness practices.

## User Journey

```
Login → Prakriti Assessment (10 questions) → Results Dashboard 
  → [NEW] "View Health Practices" Button 
  → Health Guidance Page (7-section layout)
  → Medical Disclaimer + Action Buttons
```

## Feature Architecture

### 1. Data Flow

```
Dashboard Component
  ↓ (passes prakriti, riskAssessments via state)
↓
HealthGuidance Page
  ↓
generateHealthGuidance() Function
  ↓
Returns HealthGuidance Object with:
  - lifestyle: LifestylePractice[]
  - diet: DietPractice[]
  - exercise: ExercisePractice[]
  - mental: MentalPractice[]
  - seasonal: SeasonalPractice[]
  - focusArea: string
  ↓
Renders 7-section card-based UI
```

### 2. Core Functions Added to `ayurveda-engine.ts`

#### `generateHealthGuidance(prakriti, ritu, riskAssessments)`
**Purpose**: Main function that orchestrates health guidance generation
- **Input**: Prakriti object, current Ritu, risk assessments for each dosha
- **Output**: HealthGuidance object with all recommendation arrays
- **Logic**: Prioritizes HIGH-risk doshas, uses primary dosha as secondary fallback

**Sub-functions**:
1. `generateLifestylePractices(focusDosha, primaryDosha)` - 5 daily routine practices
2. `generateDietPractices(focusDosha, ritu)` - Prefer/Limit food recommendations
3. `generateExercisePractices(focusDosha)` - 4 yoga/movement practices
4. `generateMentalPractices(focusDosha)` - 4 meditation/mindfulness practices
5. `generateSeasonalPractices(ritu, focusDosha)` - Season-specific precautions and tips
6. `capitalize(str)` - Helper function for string formatting

### 3. Component Structure

#### New File: `src/pages/HealthGuidance.tsx`

**Props** (via React Router location state):
```typescript
interface LocationState {
  prakriti?: Prakriti;
  riskAssessments?: RiskAssessment[];
}
```

**Features**:
- ✅ Authentication check (redirects to login if not authenticated)
- ✅ Back button for easy navigation
- ✅ Dosha-color accents (blue=Vata, orange=Pitta, green=Kapha)
- ✅ 7-section layout with icons and badges
- ✅ Mobile-responsive design (1 column on mobile, 2 columns on desktop)
- ✅ Medical disclaimer with clear safety warnings
- ✅ Action buttons (Back to Results, Retake Assessment)

**Sections Rendered**:

1. **Summary Card**
   - Focus area (highest risk dosha or primary dosha)
   - Current season
   - Constitutional type
   - Brief explanation of recommendations

2. **Daily Lifestyle Practices (Dinacharya)**
   - 5 practices with priority badges (high/medium/low)
   - Icons for visual interest
   - Detailed descriptions
   - Hover effects for better UX

3. **Dietary Recommendations**
   - Two subsections: "Foods to Favor" and "Foods to Limit"
   - Reason for each category
   - Grid layout showing 8-10 items per category
   - Color-coded (green for prefer, orange for limit)

4. **Physical Activity & Yoga**
   - 4 practice options
   - Labels: Calming, Balancing, Grounding, Energizing, Stimulating, Cooling, Joyful
   - Duration recommendations where applicable
   - Icons for each practice

5. **Mental & Emotional Wellbeing**
   - 4 mindfulness/meditation practices
   - Time commitment per practice
   - Clear descriptions of benefits
   - Accessibility indicators

6. **Seasonal Practices (Ritucharya)**
   - Season-specific precautions (yellow box)
   - Season-specific routine tips (blue box)
   - Explanation of why practices matter for current season

7. **Medical Disclaimer**
   - Critical warning box with red accent
   - Explicit statement: "Not medical advice"
   - 5 safety precautions
   - Statement that platform is educational

### 4. Updated Components

#### `src/components/Dashboard.tsx` (MODIFIED)

**Addition**: Navigation button to Health Guidance page

```typescript
<Button 
  onClick={() => navigate('/health-guidance', { 
    state: { prakriti, riskAssessments } 
  })}
  className="w-full mb-4"
  size="lg"
>
  <Sparkles className="w-4 h-4 mr-2" />
  View Health Practices
</Button>
```

**Location**: Right sidebar, below "Current Ritu" section
**State Passing**: Passes prakriti and riskAssessments objects to avoid recalculation

#### `src/App.tsx` (MODIFIED)

**Addition**: New route for HealthGuidance page

```typescript
import HealthGuidance from "./pages/HealthGuidance";

// Inside Routes:
<Route path="/health-guidance" element={<ProtectedRoute element={<HealthGuidance />} />} />
```

**Route Protection**: Uses ProtectedRoute wrapper to ensure authentication

## Technical Specifications

### New Interfaces in `ayurveda-engine.ts`

```typescript
export interface HealthGuidance {
  lifestyle: LifestylePractice[];
  diet: DietPractice[];
  exercise: ExercisePractice[];
  mental: MentalPractice[];
  seasonal: SeasonalPractice[];
  focusArea: string;
}

export interface LifestylePractice {
  title: string;
  description: string;
  icon: string;
  priority: 'high' | 'medium' | 'low';
}

export interface DietPractice {
  category: 'prefer' | 'limit';
  items: string[];
  reason: string;
}

export interface ExercisePractice {
  title: string;
  description: string;
  labels: string[];
  icon: string;
}

export interface MentalPractice {
  title: string;
  description: string;
  duration: string;
  icon: string;
}

export interface SeasonalPractice {
  focus: string;
  precautions: string[];
  routineTips: string[];
}
```

### Dosha-Specific Content

#### Vata Recommendations (Air + Ether)
- **Focus**: Grounding, warming, routine establishment
- **Lifestyle**: Fixed sleep times, oil massage, warm environment
- **Diet**: Warm cooked meals, healthy oils, root vegetables, warming spices
- **Exercise**: Gentle yoga, walking, pranayama, tai chi
- **Mental**: Grounding meditation, journaling, nature connection
- **Color Accent**: Blue (#3B82F6)

#### Pitta Recommendations (Fire + Water)
- **Focus**: Cooling, relaxation, moderation
- **Lifestyle**: Cool environment, moderate schedule, relaxation time
- **Diet**: Cooling foods, fresh vegetables, cooling spices, herbal teas
- **Exercise**: Swimming, moon salutation, meditation, gentle stretching
- **Mental**: Cooling meditation, mindful breaks, moon gazing
- **Color Accent**: Orange (#F97316)

#### Kapha Recommendations (Earth + Water)
- **Focus**: Stimulation, movement, variety
- **Lifestyle**: Daily exercise, varied routine, stimulating activities
- **Diet**: Light meals, warm spices, easily digestible foods
- **Exercise**: Vigorous yoga, running, kapalabhati breathing, dancing
- **Mental**: Energizing meditation, goal setting, social connection
- **Color Accent**: Green (#22C55E)

## Usage Instructions

### For End Users

1. **Navigate to Health Guidance**:
   - Complete Prakriti Assessment (10 questions)
   - Click "View Health Practices" button on Dashboard

2. **Review Recommendations**:
   - Read summary card for focus area
   - Browse each section for applicable practices
   - Note practices marked as "high" priority
   - Consider your schedule before committing to practices

3. **Implement Gradually**:
   - Start with 1-2 high-priority practices
   - Add more practices as you build routine
   - Adjust based on how your body responds

4. **Monitor Progress**:
   - Retake assessment in 3-4 weeks
   - View updated health guidance
   - Track changes in energy, digestion, sleep

### For Practitioners

1. **Share with Patients**:
   - Generate assessment and guidance
   - Print or share via email
   - Use as foundation for personalized consultations

2. **Interpret Results**:
   - Highest risk dosha = focus area
   - Primary dosha = constitutional foundation
   - Season = contextual relevance
   - Risk level = urgency of interventions

3. **Customize Further**:
   - Add professional observations
   - Adjust practices based on patient feedback
   - Note contraindications or modifications

## Design & Styling

### Color Scheme
- **Vata**: Light blue backgrounds, blue text
- **Pitta**: Light orange backgrounds, orange text
- **Kapha**: Light green backgrounds, green text
- **Defaults**: Slate gray for neutral sections

### Typography
- **Headings**: Bold, serif font (font-display)
- **Body**: Regular sans-serif for readability
- **Emphasis**: Medium weight for important items

### Layout
- **Desktop**: 1080px max-width, multi-column sections
- **Tablet**: Responsive grid (2 columns on medium screens)
- **Mobile**: Single column, full width with padding

### Interactive Elements
- Hover effects on practice cards
- Badge styling for priority levels
- Icon usage for visual scanning
- Clear call-to-action buttons

## Data Safety & Privacy

✅ **No New Data Collected**: Uses already-computed assessment results
✅ **No Server Calls**: All data stored in React state
✅ **No Tracking**: Recommendations generated client-side only
✅ **Compliant**: Medical disclaimer covers liability

## Testing Checklist

### Functionality
- [ ] Navigation to page works from Dashboard button
- [ ] Page redirects to login if not authenticated
- [ ] All 7 sections render correctly
- [ ] Back button returns to previous page
- [ ] Retake Assessment button works
- [ ] Data passes correctly between pages

### Content
- [ ] Dosha-specific recommendations display
- [ ] Season-specific practices show current season
- [ ] Medical disclaimer is visible and clear
- [ ] All icons render properly
- [ ] Text is readable without overflow

### Responsive Design
- [ ] Mobile: Single column, readable on phone
- [ ] Tablet: 2-column grid layout
- [ ] Desktop: Full layout with sidebars
- [ ] No horizontal scrolling on any device

### User Experience
- [ ] Page loads quickly
- [ ] Hover effects work smoothly
- [ ] Colors are accessible (WCAG AA)
- [ ] Links have clear visual states
- [ ] Mobile touch targets are 44px minimum

## Future Enhancements

### Phase 2
- [ ] Printable PDF version of recommendations
- [ ] Email export functionality
- [ ] Bookmark favorite practices
- [ ] Track practice completion (checklist)

### Phase 3
- [ ] AI-powered practice reminders
- [ ] Community feedback on practices
- [ ] Integration with calendar apps
- [ ] Wearable data integration

### Phase 4
- [ ] Multi-language support
- [ ] Voice-guided practices
- [ ] Practitioner notes integration
- [ ] Longitudinal progress tracking

## Troubleshooting

### Problem: Page shows fallback data instead of user's assessment
**Solution**: Ensure Dashboard passes state correctly when navigating
```javascript
navigate('/health-guidance', { 
  state: { prakriti, riskAssessments } 
})
```

### Problem: Dosha colors not showing
**Solution**: Check that Dosha color mapping is correct in DOSHA_COLORS object
- Verify class names match TailwindCSS colors
- Check if custom theme is overriding defaults

### Problem: Medical disclaimer is cut off
**Solution**: Add scroll container or increase bottom padding in page wrapper
```css
min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-8 px-4
```

### Problem: Images/icons not loading
**Solution**: Ensure Lucide Icons package is installed
```bash
npm install lucide-react
```

## Code References

### Key Files Modified
- `src/lib/ayurveda-engine.ts` - Added health guidance generation functions
- `src/pages/HealthGuidance.tsx` - New page component (NEW)
- `src/components/Dashboard.tsx` - Added navigation button
- `src/App.tsx` - Added route and import

### Lines Modified
- `ayurveda-engine.ts`: Added ~500 lines (lines 757+)
- `Dashboard.tsx`: Added 11 lines in right sidebar section
- `App.tsx`: Added 1 import + 1 route line

### File Size
- `HealthGuidance.tsx`: 380 lines
- `ayurveda-engine.ts` additions: 500 lines
- Total new code: ~880 lines

## Conclusion

The Health Guidance & Practices page transforms the RituSense platform from a diagnostic tool into a complete wellness companion. By providing actionable, dosha-specific recommendations grounded in classical Ayurvedic principles, it empowers users to take immediate steps toward better health while maintaining the scientific rigor and explainability that distinguishes this platform from ML-based competitors.
