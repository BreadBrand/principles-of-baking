import { useParams } from "react-router";
import { FormattedMessage } from "react-intl";
import "./learningStep.css";
import LearningFooter from "../LearningFooter/learningFooter";
import LessonLayout from "../LessonLayout/lessonLayout";
import Step1 from "./Step1/step1";
import Step2 from "./Step2/step2";
import Step3 from "./Step3/step3";
import Step4 from "./Step4/step4";

const components: { [key: string]: React.FC } = {
  "1": Step1,
  "2": Step2,
  "3": Step3,
  "4": Step4,
};

const StepNotFound: React.FC = () => <div><FormattedMessage id="learningStep.notFound" defaultMessage="Step not found" /></div>;

const LearningStep = () => {
  const { step } = useParams<{ step: string }>();

  //remove '1' if null return step not found
  const StepComponent = components[step ?? '1'] ?? StepNotFound;

  const lesson = parseInt(step ?? '1');

  return (
    <LessonLayout lesson={lesson}>
      <div className="stepContainer">
        <StepComponent />
        <LearningFooter step={parseInt(step ?? '0')} />
      </div>
    </LessonLayout>
  );
};

export default LearningStep;
