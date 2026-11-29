// Standard text prices checked against official model documentation, 2026-11-29.
export const TEXT_PRICES={
 'gpt-6-luna':{input:.05,cached:.005,output:.25},
 'gpt-6.2-sol':{input:2,cached:.1,output:10},
};
export function estimateTextCost(usage,model){
 const price=TEXT_PRICES[model];if(!price||!usage)return null;
 const input=usage.input_tokens,output=usage.output_tokens;
 if(!Number.isInteger(input)||!Number.isInteger(output)||input<0||output<0)return null;
 const reported=usage.input_tokens_details?.cached_tokens;
 const cached=Number.isInteger(reported)&&reported>=0&&reported<=input?reported:0;
 return ((input-cached)*price.input+cached*price.cached+output*price.output)/1000000;
}
