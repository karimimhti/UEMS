# AI-Assisted Development Prompts

During the development of the UEMS project, I used AI tools such as ChatGPT to help with different parts of the project

I mainly used AI for discussing software architecture, reviewing code, finding bugs, improving the user interface, and getting suggestions for new features

Here are some examples of the prompts I used during development

> take a look at my project structure and tell me if everything is organized properly

> review the whole project from a software architecture perspective and point out anything that might cause problems later

> review my database models, i have users, events, and registrations. are the relationships and foreign keys correct

> what is a good way to manage student, organizer, and admin permissions without repeating role checks everywhere

> how should i design the registration process so students are either confirmed or added to the waiting list based on event capacity

> check if my api endpoints follow a consistent rest structure

> review this endpoint and check its validation, database operations, and error handling

> are these pydantic schemas designed correctly? can you suggest a better way to validate the input

> i want the frontend to receive meaningful error messages instead of generic server errors. please improve the exception handling

> i am using asia/tehran as the timezone. check if my datetime comparisons and validations are correct

> when someone cancels a confirmed registration, the first person in the waiting list should automatically get their place. check this logic

> could this registration process cause problems if two students register at the same time

> is my jwt implementation secure enough? check token expiration, validation, and how i am handling authentication

> make sure students, organizers, and admins can only perform actions allowed for their roles

> organizers should only edit or cancel their own upcoming events, but admins can manage all events. check this logic

> check if this frontend request matches my fastapi endpoint

> check my ProtectedRoute implementation. users should not be able to access dashboards that don't belong to their roles

> improve this form validation and show clear error messages next to invalid fields

> redesign these event cards. i want the title, category, date, location, and capacity to be easier to find

> instead of showing several buttons in every row, put the user actions inside a dropdown menu

> make this modal look cleaner. i want a simple design with rounded corners, a close button, and proper spacing

> create a custom modal for confirming actions like cancelling events or removing registrations

> i want a simple jalali date picker with persian digits and 24-hour time selection. help me implement it

> review this code and tell me what is wrong or what could be improved

> this code works, but make it cleaner without changing its functionality

> i will send you the whole file. please review it and suggest improvements. don't remove anything that is still being used

> check if i am handling all possible errors here

> i am getting this error. explain what causes it and how to fix it

> this feature is not working as expected. follow the code from the frontend to the backend to find the problem

> i am getting this react error in the browser console. check the component and find the error

> i am getting a database error when performing this operation. explain it and show me how to fix it

> the displayed time is different from what i expected. check if this is a timezone conversion problem

> suggest some test cases for this feature. i want to test both normal situations and edge cases

> explain how this part works. walk me through it step by step

> can you give me the complete updated file

> don't change the other parts, just fix this issue

> i tried your solution but i am still getting the same error

> can we make this simpler

> is there any other way to do this without adding another library

## Notes

- These prompts represent examples of AI-assisted interactions during the development of UEMS
- AI-generated code and suggestions were reviewed, tested, and modified before being used in the project
