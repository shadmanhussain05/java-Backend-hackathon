package com.ziprun.ai;

import com.ziprun.entity.Agent;
import com.ziprun.entity.Order;
import com.ziprun.enums.TriggerReason;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class PromptBuilder {

    public String buildPrompt(
            Order order,
            List<Agent> agents,
            TriggerReason triggerReason){

        StringBuilder prompt = new StringBuilder();

        if(triggerReason == TriggerReason.AGENT_OFFLINE){

            prompt.append("""
You are helping ZipRun recover from an agent going OFFLINE.

Choose the best replacement agent.

Return ONLY JSON.

""");

        }else{

            prompt.append("""
You are assigning an order to the best delivery agent.

Return ONLY JSON.

""");

        }

        prompt.append("\nOrder:\n");
        prompt.append(order.getDescription());

        prompt.append("\n\nAvailable Agents:\n");

        for(Agent agent : agents){

            prompt.append(agent.getId())
                    .append(" - ")
                    .append(agent.getName())
                    .append(" Load=")
                    .append(agent.getActiveOrderCount())
                    .append("\n");
        }

        prompt.append("""

Return JSON ONLY

{
"recommendedAgentId":"",
"confidence":0.95,
"reasoning":""
}

""");

        return prompt.toString();

    }

}
