import {estimateTextCost} from '../dist/question-cost.js';

export {estimateTextCost};

export function estimateImageCost(usage,model){
 if(model!=='gpt-image-2.6-sunburst'||!usage)return null;
 const input=usage.input_tokens,output=usage.output_tokens,details=usage.input_tokens_details||{};
 if(!Number.isInteger(input)||input<0||!Number.isInteger(output)||output<0)return null;
 const imageInput=Number.isInteger(details.image_tokens)&&details.image_tokens>=0?details.image_tokens:0;
 const textInput=Number.isInteger(details.text_tokens)&&details.text_tokens>=0?details.text_tokens:Math.max(0,input-imageInput);
 if(imageInput+textInput>input)return null;
 return (imageInput*8+textInput*5+output*30)/1000000;
}
