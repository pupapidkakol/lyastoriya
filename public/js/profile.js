let profileParams = new URLSearchParams(window.location.search);
let viewedUsername = profileParams.get('user') || profileParams.get('username');

function renderProfile(data, isOther) {
    document.querySelector('.profile__name').textContent = data.user.username;
    document.querySelector('.profile__bio').textContent = isOther
        ? 'Публічний профіль користувача.'
        : 'Ваш особистий профіль.';
    document.querySelector('.profile__avatar').alt = 'Аватар ' + data.user.username;
    showStats(data.stats);
    let progressLabel = document.getElementById('progLabel');
    if (progressLabel) progressLabel.textContent = isOther ? 'Публічний профіль' : 'Твій профіль';
}

if (viewedUsername) {
    api.user(viewedUsername).then(function (data) {
        renderProfile(data, true);
    }).catch(function (error) {
        console.error(error);
        document.getElementById('profileRoot').textContent = error.status === 404
            ? 'Користувача не знайдено.'
            : 'Не вдалося завантажити профіль.';
    });
} else {
    window.currentUserPromise.then(function (data) {
        if (!data || !data.user) {
            document.getElementById('profileRoot').textContent = 'Спочатку увійдіть у систему.';
            return;
        }
        renderProfile(data, false);
    }).catch(function (error) {
        console.error(error);
        document.getElementById('profileRoot').textContent = 'Не вдалося завантажити профіль.';
    });
}

let searchTimer;
let userSearch = document.getElementById('userSearch');
let usersList = document.getElementById('usersList');

function renderUsers(query) {
    api.users(query).then((data) => {
        usersList.textContent = '';
        if (!data.users.length) {
            let empty = document.createElement('p');
            empty.className = 'users-list__empty';
            empty.textContent = 'Користувачів не знайдено.';
            usersList.appendChild(empty);
            return;
        }
        data.users.forEach(function (item) {
            let link = document.createElement('a');
            link.className = 'users-list__item';
            link.href = '/profile.html?user=' + encodeURIComponent(item.username);
            link.textContent = item.username;
            usersList.appendChild(link);
        });
    }).catch(function (error) {
        console.error(error);
        usersList.textContent = 'Не вдалося завантажити користувачів.';
    });
}

if (userSearch) {
    userSearch.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => { renderUsers(userSearch.value.trim()); }, 200);
    });
}
renderUsers('');