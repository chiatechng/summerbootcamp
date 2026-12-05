// Each tuple contains a course, a worked problem and its solution.
const college = [
 ["Physics","Resultant displacement","A surveyor walks 30 m east and 40 m north. Find the displacement.","The two legs are perpendicular. The magnitude is √(30² + 40²) = 50 m. Its direction is tan⁻¹(40/30) = 53.1° north of east."],
 ["Mathematics","Estimate an area by integration","Find the area under y = 2x between x = 1 and x = 3.","Integrate 2x to obtain x². Evaluate at both limits and subtract to obtain 9 − 1 = 8 square units."],
 ["Electrical & Electronic Engineering","Voltage division","A 12 V supply feeds 2 kΩ and 4 kΩ resistors in series. Find the voltage across the larger resistor.","The same current passes through both resistors. I = 12/6000 = 2 mA. The voltage across 4 kΩ is 0.002 × 4000 = 8 V."],
 ["Chemistry","Diluting a stock solution","How much 0.5 mol/L stock solution supplies 250 mL at 0.1 mol/L?","Conservation of solute gives C₁V₁ = C₂V₂. Measure 50 mL of stock and dilute to a final volume of 250 mL."],
 ["Biology","Field sampling with quadrats","Four 1 m² quadrats contain 3, 7, 4 and 6 grasses. Estimate the population over 120 m².","The mean density is 20/4 = 5 plants per m². Multiplying by 120 gives an estimate of 600 plants. Random quadrat placement helps make this estimate representative."],
 ["Cybersecurity","Least privilege in a college library","A library assistant needs to issue books. Which permissions should the account receive?","Allow reading the catalogue and updating loan records. Reserve changes to user roles for an administrator. Review access when staff duties change."],
 ["Data Science","Choosing a measure of centre","Compare the mean and median of waiting times 3, 4, 4, 5 and 24 minutes.","The mean is 40/5 = 8 minutes. The middle observation is 4 minutes. The single long wait pulls the mean upwards."],
 ["Artificial Intelligence","Evaluate a decision rule","A classifier flags 20 items for review. Sixteen flags are correct. What is its precision?","Precision is the fraction of flagged cases that are true positives. Divide 16 by 20 to get 0.80. Recall requires the total number of actual positives."],
 ["Machine Learning","Avoid data leakage","A model predicts tomorrow’s electricity demand. How should a year of observations be split for evaluation?","Train on earlier dates and test on later dates. Fit transformations with training data only. This preserves the order in which information becomes available."],
 ["Web Development","Build an accessible form","How can a screen reader associate a text input with its visible label?","Give the input a unique id and set the label’s for attribute to that id. Activating the label now also focuses the field."],
 ["Software Engineering","Design a boundary test","A result system accepts integer marks from 0 through 100. Which inputs test its boundaries?","Use −1, 0, 1, 99, 100 and 101. Accept the four values inside the interval and reject the two outside it."],
 ["Robotics & Mechatronics","Wheel travel","A robot wheel of diameter 0.10 m turns ten times without slipping. How far does it travel?","One revolution travels πd metres. Ten revolutions cover 10 × π × 0.10 ≈ 3.14 m."],
 ["Renewable Energy Engineering","Estimate daily energy","A 200 W panel receives four equivalent peak-sun hours. Estimate output at 80% system efficiency.","Multiply rated power by time and efficiency. The estimate is 200 × 4 × 0.8 = 640 Wh per day."],
 ["Embedded Systems & IoT","Budget sensor storage","A temperature logger saves a 12-byte reading every minute. Find the daily storage before overhead.","A day contains 1,440 minutes. Raw data requires 1,440 × 12 = 17,280 bytes. Allow additional space for timestamps if they are stored separately."],
 ["Statistics & Probability","Sampling without replacement","A box holds three blue and two green counters. Find the probability of drawing two blue counters.","The first blue has probability 3/5. After it is removed, the second has probability 2/4. Multiply to obtain 3/10."],
 ["Computer-Aided Design","Scale a drawing","A bracket is 75 mm wide. What width should it occupy on a drawing at 2 to 1 scale?","Multiply the real width by two to draw 150 mm. Label the dimension with its actual manufactured width of 75 mm."]
];
const school = {
 JSS1:["Mathematics","Place value","What is the value of 7 in 47,205?","7,000","700","70","7","The digit occupies the thousands column. Multiply 7 by 1,000."],
 JSS2:["Mathematics","Direct proportion","Four notebooks cost ₦1,200. What do seven cost at the same rate?","₦2,100","₦1,800","₦2,400","₦3,600","One costs ₦1,200 ÷ 4 = ₦300. Seven cost 7 × ₦300 = ₦2,100."],
 JSS3:["Mathematics","Solve a linear equation","If 3x − 4 = 17, find x.","7","5","9","21","Add 4 to both sides to get 3x = 21. Divide by 3 to obtain x = 7."],
 SS1:["Physics","Speed and distance","A trolley covers 150 m in 30 s. Find its average speed.","5 m/s","0.2 m/s","120 m/s","4,500 m/s","Average speed equals total distance divided by elapsed time. Calculate 150/30 = 5 m/s."],
 SS2:["Physics","Energy in motion","A 2 kg cart moves at 3 m/s. What is its kinetic energy?","9 J","3 J","6 J","18 J","Use E = ½mv². Substitution gives ½ × 2 × 3² = 9 J."],
 SS3:["Physics","Power in a circuit","A lamp draws 0.5 A from a 12 V supply. Find its power.","6 W","24 W","12.5 W","0.042 W","Electrical power P = VI. Multiplying 12 V by 0.5 A gives 6 W."]
};
module.exports = {college,school};
