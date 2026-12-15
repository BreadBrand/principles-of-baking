import { useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import usePageTitle from '../../Hooks/usePageTitle';
import LessonLayout from '../LessonLayout/lessonLayout';
import LearningFooter from '../LearningFooter/learningFooter';
import UnitToggle from '../UnitToggle/UnitToggle';
import WaveText from '../WaveText/waveText';
import { FIRST_BAKE_INGREDIENTS } from '../../Utility/firstBakeRecipe';
import { formatIngredientDisplay } from '../../Utility/formatIngredientDisplay';
import { localizeIngredientName } from '../../Utility/localizeIngredientName';
import './getStarted.css';

const waveTag = (chunks: React.ReactNode[]) => <WaveText text={chunks.join("")} />;

const GetStarted = () => {
  const intl = useIntl();
  usePageTitle(intl.formatMessage({ id: 'getStarted.title', defaultMessage: 'Your first loaf' }));
  const [unit, setUnit] = useState("cups");
  const toggleUnit = () => setUnit(previous => (previous === "g" ? "cups" : "g"));

  return (
    <LessonLayout lesson={0}>
      <div className="firstBake">
        <h1 className="firstBakeTitle">
          <FormattedMessage id="getStarted.title" defaultMessage="Your first loaf" />
        </h1>
        <p className="firstBakeLead">
          <FormattedMessage
            id="getStarted.intro"
            defaultMessage="Getting started with baking bread can be <wave>easy</wave>. If you don't have any specialized equipment yet, you can start with a simple recipe that doesn't require any special tools. And as you learn, you can decide if you want to invest in more tools."
            values={{ wave: waveTag }}
          />
        </p>

        <h2><FormattedMessage id="getStarted.needsHeading" defaultMessage="What you'll need" /></h2>
        <div className="needCards">
          <section className="needCard">
            <h3><FormattedMessage id="getStarted.scaleTitle" defaultMessage="A kitchen scale" /></h3>
            <p><FormattedMessage id="getStarted.scale" defaultMessage="The most important thing to have. It helps you measure your ingredients accurately and consistently. It's fairly inexpensive and will last you a long time." /></p>
          </section>
          <section className="needCard">
            <h3><FormattedMessage id="getStarted.bowlTitle" defaultMessage="A mixing bowl" /></h3>
            <p><FormattedMessage id="getStarted.bowl" defaultMessage="Big enough to hold all your ingredients. A glass or metal bowl works, or a plastic container." /></p>
          </section>
          <section className="needCard">
            <h3><FormattedMessage id="getStarted.vesselTitle" defaultMessage="A baking vessel" /></h3>
            <p><FormattedMessage id="getStarted.vessel" defaultMessage="A Dutch oven, a baking stone, or a baking sheet. Or a cast iron skillet or a large pot, with a lid." /></p>
          </section>
        </div>

        <h2><FormattedMessage id="getStarted.ingredients" defaultMessage="Ingredients" /></h2>
        <p>
          <FormattedMessage
            id="getStarted.units"
            defaultMessage="For this first recipe, I'll give you the ingredients in <wave>cups</wave> and <wave>tablespoons</wave> as well as grams. But as you get more comfortable with baking, you'll want to switch to using grams for more consistent results."
            values={{ wave: waveTag }}
          />
        </p>
        <div className="firstBakeBox">
          <UnitToggle unit={unit} onChange={toggleUnit} />
          <ul className="firstBakeIngredients">
            {FIRST_BAKE_INGREDIENTS.map(ingredient => (
              <li key={ingredient.id}>
                {formatIngredientDisplay(
                  { ...ingredient, ingredientName: localizeIngredientName(ingredient.ingredientName, intl) },
                  unit,
                  intl,
                )}
              </li>
            ))}
          </ul>
        </div>

        <h2><FormattedMessage id="getStarted.instructions" defaultMessage="Instructions" /></h2>
        <div className="timeline">
          <section>
            <h3 className="timelinePhaseLabel"><FormattedMessage id="getStarted.phaseMix" defaultMessage="Mix" /></h3>
            <ol className="timelineSteps">
              <li><FormattedMessage id="getStarted.step1" defaultMessage="Start by adding the water, yeast, and salt to a bowl and mix until the yeast is dissolved." /></li>
              <li><FormattedMessage id="getStarted.step2" defaultMessage="Add the flour and mix until the dough comes together." /></li>
            </ol>
          </section>
          <section>
            <h3 className="timelinePhaseLabel"><FormattedMessage id="getStarted.phaseRest" defaultMessage="Rest and rise" /></h3>
            <ol className="timelineSteps">
              <li>
                <FormattedMessage id="getStarted.step3" defaultMessage="Cover the bowl with a towel and let it rest." />
                <span className="timeChip"><FormattedMessage id="getStarted.timeMinutesRange" defaultMessage="{from}–{to} min" values={{ from: 12, to: 18 }} /></span>
              </li>
              <li><FormattedMessage id="getStarted.step4" defaultMessage="After the dough has rested, fold the dough over itself a few times." /></li>
              <li>
                <FormattedMessage id="getStarted.step5" defaultMessage="Cover the bowl again and let it rise until the dough has doubled." />
                <span className="timeChip"><FormattedMessage id="getStarted.timeHoursRange" defaultMessage="{from}–{to} h" values={{ from: 1, to: 2 }} /></span>
              </li>
            </ol>
          </section>
          <section>
            <h3 className="timelinePhaseLabel"><FormattedMessage id="getStarted.phaseBake" defaultMessage="Bake" /></h3>
            <ol className="timelineSteps">
              <li><FormattedMessage id="getStarted.step6" defaultMessage="Preheat your oven to 450 degrees Fahrenheit or 232 degrees Celsius." /></li>
              <li><FormattedMessage id="getStarted.step7" defaultMessage="Place your baking vessel in the oven to heat up." /></li>
              <li><FormattedMessage id="getStarted.step8" defaultMessage="Once the oven is preheated and the dough has risen, carefully remove the baking vessel from the oven." /></li>
              <li><FormattedMessage id="getStarted.step9" defaultMessage="Place the dough in the baking vessel and spray with water if you have a spray bottle and cover with the lid." /></li>
              <li>
                <FormattedMessage id="getStarted.step10" defaultMessage="Bake covered." />
                <span className="timeChip"><FormattedMessage id="duration.minutes" defaultMessage="{minutes} min" values={{ minutes: 30 }} /></span>
              </li>
              <li>
                <FormattedMessage id="getStarted.step11" defaultMessage="Remove the lid and keep baking." />
                <span className="timeChip"><FormattedMessage id="duration.minutes" defaultMessage="{minutes} min" values={{ minutes: 15 }} /></span>
              </li>
            </ol>
          </section>
          <section>
            <h3 className="timelinePhaseLabel"><FormattedMessage id="getStarted.phaseCool" defaultMessage="Cool" /></h3>
            <ol className="timelineSteps">
              <li><FormattedMessage id="getStarted.step12" defaultMessage="Remove the bread from the oven and let it cool before slicing." /></li>
            </ol>
          </section>
        </div>

        <p className="firstBakeNext">
          <FormattedMessage id="getStarted.next" defaultMessage="Once you've mastered this recipe, you can start experimenting with different flours, adding seeds, nuts, other ingredients, and trying different baking techniques. If you are interested in learning more, click next." />
        </p>
        <LearningFooter step={0} />
      </div>
    </LessonLayout>
  );
}

export default GetStarted;
