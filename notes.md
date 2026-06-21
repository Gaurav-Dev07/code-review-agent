1. create an endpoint where on calling it, we will get user details from github.
2. We will save user in db, with it's access token with status active
3. after this the api will return the user details.
4. now we will use the token for communicating with github.

// create a seprate authO APP with a github account dedicated to github authentication


<!-- plan of action -->
1. update everything from env.
2. create an authO APP.
3. Integrate with new authO App.
4. create the new login API.
5. Implement maintaining the repositories status in which they are already applied.
5.1. instead of calling github repositories apis from the frontend, call from the backend server where it can give the agent applied status as well.
